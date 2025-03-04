from ortools.linear_solver import pywraplp
from database import db, Marker, Worker
from flask import Blueprint, jsonify
from geopy.distance import geodesic
import json

algorithm_bp = Blueprint('algorithm', __name__, url_prefix='/api')

@algorithm_bp.route('/dispatch', methods=['GET'])
def dispatch():
    workers = Worker.query.all()
    markers = Marker.query.all()
    required_cleaners = [[m.id, m.require_num] for m in markers]
    markers_position = [[m.lat, m.lng] for m in markers]
    workers_position = [[w.id, [w.lat, w.lng]] for w in workers]
    distance_matrix = []
    for wp in workers_position:
        distance = []
        for mp in markers_position:
            distance.append(geodesic(mp, wp[1]).meters)
        distance_matrix.append([wp[0], distance])
    result = assign_cleaners(required_cleaners, distance_matrix)
    print('----------------------------------------------------')
    print(result)
    print('----------------------------------------------------')
    result1 = {"routes": []}
    for r in result["assignments"]:
        workerId = r[0]
        markerId = r[1]
        w = Worker.query.filter_by(id=workerId).first()
        m = Marker.query.filter_by(id=markerId).first()
        result1["routes"].append({
            "start": [w.lat, w.lng],
            "end": [m.lat, m.lng],
        })

    return jsonify(result1)

def assign_cleaners(required_cleaners, distance_matrix):
    # 解析输入格式
    num_workers = len(distance_matrix)  # 可用清洁工人数
    worker_ids = [worker[0] for worker in distance_matrix]  # 提取清洁工 ID
    location_ids = [loc[0] for loc in required_cleaners]  # 提取所有位置 ID
    required_counts = {loc[0]: loc[1] for loc in required_cleaners}  # 位置ID -> 需求人数

    # 计算总需求人数
    total_required = sum(required_counts.values())

    # 如果需求人数大于工人总数，删除需求较少的地点直到满足约束
    while total_required > num_workers:
        min_location = min(required_cleaners, key=lambda x: x[1])  # 找到需求人数最少的地点
        required_cleaners.remove(min_location)  # 删除该地点
        del required_counts[min_location[0]]  # 从需求字典中移除
        total_required = sum(required_counts.values())  # 重新计算需求

    # 更新地点 ID 列表
    location_ids = [loc[0] for loc in required_cleaners]
    num_locations = len(location_ids)

    # 生成新的距离矩阵，仅包含有效的地点
    distances = {worker[0]: {location_ids[j]: worker[1][j] for j in range(num_locations)} for worker in distance_matrix}

    # 创建求解器
    solver = pywraplp.Solver.CreateSolver('SCIP')
    if not solver:
        return {'status': 'SOLVER_ERROR', 'reason': 'Solver initialization failed.', 'assignments': None}

    # 创建决策变量 x[i, j]，表示工人 worker_id 是否分配到地点 location_id
    x = {}
    for worker_id in worker_ids:
        for location_id in location_ids:
            x[worker_id, location_id] = solver.IntVar(0, 1, f'worker_{worker_id}_location_{location_id}')

    # 约束1：每个工人最多分配到一个地点
    for worker_id in worker_ids:
        constraint = solver.Constraint(0, 1)  # 允许工人不被分配
        for location_id in location_ids:
            constraint.SetCoefficient(x[worker_id, location_id], 1)

    # 约束2：每个地点需要的清洁工数量必须满足
    for location_id in location_ids:
        required = required_counts[location_id]
        constraint = solver.Constraint(required, required)  # 确保正好满足需求
        for worker_id in worker_ids:
            constraint.SetCoefficient(x[worker_id, location_id], 1)

    # 目标函数：最小化总距离
    objective = solver.Objective()
    for worker_id in worker_ids:
        for location_id in location_ids:
            objective.SetCoefficient(x[worker_id, location_id], distances[worker_id][location_id])
    objective.SetMinimization()

    # 求解问题
    status = solver.Solve()

    # 处理并返回结果
    if status == solver.OPTIMAL:
        assignments = []
        total_cost = 0
        for worker_id in worker_ids:
            for location_id in location_ids:
                if x[worker_id, location_id].solution_value() > 0.5:
                    assignments.append([worker_id, location_id])
                    total_cost += distances[worker_id][location_id]
        return {
            'status': 'OPTIMAL',
            'total_cost': total_cost,
            'assignments': assignments
        }
    elif status == solver.INFEASIBLE:
        return {
            'status': 'NO_SOLUTION',
            'reason': 'Problem is infeasible due to constraints.',
            'assignments': None
        }
    else:
        return {
            'status': 'UNKNOWN',
            'reason': 'Solver did not return an optimal solution.',
            'assignments': None
        }

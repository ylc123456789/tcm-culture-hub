from flask import Blueprint, jsonify, request
from database import db, Worker

worker_bp = Blueprint('worker', __name__, url_prefix='/api/workers')

@worker_bp.route('/', methods=['GET'])
def get_markers():
    workers = Worker.query.all()
    result = {
        "workers": []
    }
    for worker in workers:
        lat = worker.lat
        lng = worker.lng
        name = worker.name
        status = worker.status
        result['workers'].append({
            "lat": lat,
            "lng": lng,
            "name": name,
            "status": status
        })

    return jsonify(result)

@worker_bp.route('/', methods=['POST'])
def add_marker():
    data = request.json
    if not data or "lat" not in data or "lng" not in data or "name" not in data or "state" not in data:
        return jsonify({"error": "缺少 lat 或 lng 参数 或 name 参数 或 state 参数"}), 400

    new_worker = Worker(lat=data["lat"], lng=data["lng"], name=data["name"], state=data["state"])
    db.session.add(new_worker)
    db.session.commit()

    return jsonify({"message": "工人已添加", "worker": [new_worker.lat, new_worker.lng, new_worker.name, new_worker.state]}), 201

@worker_bp.route('/', methods=['DELETE'])
def delete_marker():
    data = request.json
    if not data or "lat" not in data or "lng" not in data:
        return jsonify({"error": "请求格式错误，应为 {'lat': xx.xx, 'lng': xx.xx}"}), 400

    try:
        lat, lng = data["lat"], data["lng"]
        worker = Worker.query.filter_by(lat=lat, lng=lng).first()

        if worker:
            db.session.delete(worker)
            db.session.commit()
            return jsonify({"message": "工人删除成功", "deleted_worker": [lat, lng]}), 200
        else:
            return jsonify({"error": "未找到匹配的工人"}), 404

    except Exception as e:
        db.session.rollback()
        return jsonify({"error": f"删除时发生错误: {str(e)}"}), 500
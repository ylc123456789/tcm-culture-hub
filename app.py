import json

from flask import Flask, jsonify, send_from_directory, request
from flask_cors import CORS  # 导入 CORS
from database import db, DATABASE_URI, User, Marker, init_db, Area  # 导入数据库配置和模型

app = Flask(__name__, static_folder='static', template_folder='templates')

# 配置 Flask-SQLAlchemy
app.config["SQLALCHEMY_DATABASE_URI"] = DATABASE_URI
app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False

# 绑定数据库对象到 Flask 应用
db.init_app(app)

# 初始化数据库（创建表 + 插入默认数据）
init_db(app)

# 启用 CORS（允许所有来源访问 API）
CORS(app, resources={r"/api/*": {"origins": "*"}})  # 允许所有前端访问 API

@app.route('/')
def serve():
    return send_from_directory('templates', 'index.html')

# @app.route('/')
# def hello_world():  # put application's code here
#     return 'Ciallo～(∠・ω< )⌒★ TOGAWA Group'


if __name__ == '__main__':
    app.run()

@app.route('/api/data')
def get_data():
    return jsonify({"message": "Hello from Flask!"})

@app.route('/api/areas', methods=['GET'])
def get_areas():
    areas = Area.query.all()
    result = {
        "areas": []
    }
    for area in areas:
        coordinates = json.loads(area.coordinates)  # 反序列化为列表
        result["areas"].append({
            "type": area.type,
            "coordinates": coordinates
        })
    return jsonify(result)

@app.route('/api/markers', methods=['GET'])
def get_markers():
    markers = Marker().query.all()
    return jsonify({"markers": [[m.lat, m.lng] for m in markers]})

@app.route('/api/markers', methods=['POST'])
def add_marker():
    data = request.json  # 获取前端发送的数据
    if not data or "lat" not in data or "lng" not in data:
        return jsonify({"error": "缺少 lat 或 lng 参数"}), 400

    # 创建并保存新 Marker
    new_marker = Marker(lat=data["lat"], lng=data["lng"])
    db.session.add(new_marker)
    db.session.commit()

    return jsonify({"message": "标记已添加", "marker": [new_marker.lat, new_marker.lng]}), 201

@app.route('/api/marker', methods=['DELETE'])
def delete_marker():
    data = request.json  # 获取前端传入的数据
    if not data or "lat" not in data or "lng" not in data:
        return jsonify({"error": "请求格式错误，应为 {'lat': xx.xx, 'lng': xx.xx}"}), 400

    try:
        lat, lng = data["lat"], data["lng"]
        marker = Marker.query.filter_by(lat=lat, lng=lng).first()

        if marker:
            db.session.delete(marker)
            db.session.commit()
            return jsonify({"message": "标记删除成功", "deleted_marker": [lat, lng]}), 200
        else:
            return jsonify({"error": "未找到匹配的标记"}), 404

    except Exception as e:
        db.session.rollback()
        return jsonify({"error": f"删除时发生错误: {str(e)}"}), 500

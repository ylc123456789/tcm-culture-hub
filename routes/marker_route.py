from flask import Blueprint, jsonify, request
from database import db, Marker

marker_bp = Blueprint('marker', __name__, url_prefix='/api/markers')

@marker_bp.route('/', methods=['GET'])
def get_markers():
    markers = Marker.query.all()
    return jsonify({"markers": [[m.lat, m.lng] for m in markers]})

@marker_bp.route('/', methods=['POST'])
def add_marker():
    data = request.json
    if not data or "lat" not in data or "lng" not in data:
        return jsonify({"error": "缺少 lat 或 lng 参数"}), 400

    new_marker = Marker(lat=data["lat"], lng=data["lng"])
    db.session.add(new_marker)
    db.session.commit()

    return jsonify({"message": "标记已添加", "marker": [new_marker.lat, new_marker.lng]}), 201

@marker_bp.route('/', methods=['DELETE'])
def delete_marker():
    data = request.json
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
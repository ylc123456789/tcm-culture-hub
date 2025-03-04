from flask import Blueprint, jsonify
from database import db, Area
import json

area_bp = Blueprint('area', __name__, url_prefix='/api/areas')

@area_bp.route('/', methods=['GET'])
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
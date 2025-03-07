from flask import Blueprint, jsonify
from database import db, Area, Herb
import json
import re
import osmnx as ox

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

@area_bp.route('/herb/<int:id>', methods=['GET'])
def get_herb_area(id):
    herb = Herb.query.filter_by(id=id).first()
    area_str = herb.production_regions
    provinces = [
        'Anhui', 'Beijing', 'Chongqing', 'Fujian', 'Gansu', 'Guangdong', 'Guangxi', 'Guizhou', 'Hainan', 'Hebei',
        'Heilongjiang', 'Henan', 'Hong Kong', 'Hubei', 'Hunan', 'Inner Mongolia', 'Jiangsu', 'Jiangxi', 'Jilin',
        'Liaoning', 'Macau', 'Ningxia', 'Qinghai', 'Shaanxi', 'Shandong', 'Shanghai', 'Shanxi', 'Sichuan', 'Tianjin',
        'Tibet', 'Xinjiang', 'Yunnan', 'Zhejiang'
    ]

    # 构建正则表达式模式，匹配完整的省份名称（不区分大小写）
    # 使用非捕获组 (?:...) 处理多词名称
    pattern = r'\b(?:' + '|'.join(re.escape(province) for province in provinces) + r')\b'
    matches = re.findall(pattern, area_str, flags=re.IGNORECASE)

    # 去重并保留原始大小写（根据实际需求调整）
    unique_matches = []
    seen = set()
    for match in matches:
        for province in provinces:
            if province.lower() == match.lower() and province not in seen:
                unique_matches.append(province)
                seen.add(province)
    if unique_matches:
        return jsonify({
            'matches': unique_matches,
        })
    else:
        return jsonify({
            'matches': 'no relate area'
        })
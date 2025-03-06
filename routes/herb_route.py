import json

from flask import Blueprint, jsonify, request
from database import db, Herb, Prescription

herb_dp = Blueprint('herb', __name__, url_prefix='/api/herbs')

@herb_dp.route('/', methods=['GET'])
def get_herbs():
    herbs = Herb.query.all()
    result = []
    for herb in herbs:
        result.append({
            'id': herb.id,
            'name': herb.name,
            'image': herb.image
        })
    return jsonify(result)

@herb_dp.route('/<string:category>', methods=['GET'])
def get_herbs_by_category(category):
    herbs = Herb.query.filter_by(category=category).all()
    if not herbs:
        return jsonify({'error': 'No herbs found with category {}'.format(category)})
    result = []
    for herb in herbs:
        result.append({
            'id': herb.id,
            'name': herb.name,
            'image:': herb.image
        })
    return jsonify(result)

@herb_dp.route('/<int:id>', methods=['GET'])
def get_herb(id):
    herb = Herb.query.filter_by(id=id).first()
    if not herb:
        return jsonify({'error': 'No prescription found'}), 404

    relate_prescription_id = json.loads(herb.relate_prescription)
    relate_prescription_name = []
    for pid in relate_prescription_id:
        pre = Prescription.query.filter_by(id=pid).first()
        relate_prescription_name.append(pre.name)

    return jsonify({
        "id": herb.id,
        "name": herb.name,
        "category": herb.category,
        "origin": herb.origin,
        "production_regions": herb.production_regions,
        "properties": herb.properties,
        "functions": herb.functions,
        "image": herb.image,
        "relate_prescription": relate_prescription_name,
        "classification": herb.classification,
    })

@herb_dp.route('/categories', methods=['GET'])
def get_category():
    herbs = Herb.query.all()
    categories = []
    for herb in herbs:
        if herb.category not in categories:
            categories.append(herb.category)
    result = json.dumps(categories)
    return result

@herb_dp.route('/search', methods=['POST'])
def get_herb_by_name():
    data = request.get_json()
    name = data.get("name")
    if not name:
        return jsonify({'error': 'No name provided'}), 400
    try:
        herbs = Herb.query.filter(Herb.name.ilike(f'%{name}%')).all()
        result = []
        for herb in herbs:
            result.append({
                'id': herb.id,
                'name': herb.name,
            })
        return jsonify(result)
    except Exception as e:
        return jsonify({'error': str(e)}), 500
import json

from flask import Blueprint, jsonify, request
from database import db, Herb, Prescription, ChinesePrescription, ChineseHerb

herb_dp = Blueprint('herb', __name__, url_prefix='/api/herbs')

@herb_dp.route('/', methods=['GET'])
def get_herbs():
    lang = request.args.get('lang', 'zh')
    result = []
    if lang == 'en':
        herbs = Herb.query.all()
    else:
        herbs = ChineseHerb.query.all()
    for herb in herbs:
        result.append({
            'id': herb.id,
            'name': herb.name,
            'image': herb.image
        })
    return jsonify(result)

@herb_dp.route('/add', methods=['POST'])
def add_herb():
    data = request.get_json()
    name = data.get('name')
    enName = data.get('enName')
    category = data.get('category')
    enCategory = data.get('enCategory')
    origin = data.get('origin')
    enOrigin = data.get('enOrigin')
    production_regions = data.get('production_regions')
    enProduction_region = data.get('enProduction_region')
    properties = data.get('properties')
    enProperties = data.get('enProperties')
    functions = data.get('functions')
    enFunctions = data.get('enFunctions')
    image = data.get('image')
    enImage = data.get('enImage')
    classification = data.get('classification')
    enClassification = data.get('enClassification')

@herb_dp.route('/<string:category>', methods=['GET'])
def get_herbs_by_category(category):
    lang = request.args.get('lang', 'zh')
    result = []
    if lang == 'en':
        herbs = Herb.query.filter_by(category=category).all()
    else:
        herbs = ChineseHerb.query.filter_by(category=category).all()
    if not herbs:
        return jsonify({'error': 'No herbs found with category {}'.format(category)})
    for herb in herbs:
        result.append({
            'id': herb.id,
            'name': herb.name,
            'image:': herb.image
        })
    return jsonify(result)

@herb_dp.route('/classification/<string:classification>', methods=['GET'])
def get_herbs_by_classification(classification):
    lang = request.args.get('lang', 'zh')
    result = []
    if lang == 'en':
        herbs = Herb.query.filter_by(classification=classification).all()
    else:
        herbs = ChineseHerb.query.filter_by(classification=classification).all()
    if not herbs:
        return jsonify({'error': 'No herbs found with category {}'.format(classification)})
    for herb in herbs:
        result.append({
            'id': herb.id,
            'name': herb.name,
            'image:': herb.image
        })
    return jsonify(result)

@herb_dp.route('/<int:id>', methods=['GET'])
def get_herb(id):
    lang = request.args.get('lang', 'zh')
    if lang == 'en':
        herb = Herb.query.filter_by(id=id).first()
    else:
        herb = ChineseHerb.query.filter_by(id=id).first()
    if not herb:
        return jsonify({'error': 'No prescription found'}), 404

    relate_prescription_id = json.loads(herb.relate_prescription)
    relate_prescription_name = []
    for pid in relate_prescription_id:
        if lang == 'en':
            pre = Prescription.query.filter_by(id=pid).first()
        else:
            pre = ChinesePrescription.query.filter_by(id=pid).first()
        relate_prescription_name.append(pre.name)

    return jsonify({
        "id": herb.id,
        "name": herb.name,
        'cnName': ChineseHerb.query.filter_by(id=herb.id).first().name,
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
    lang = request.args.get('lang', 'zh')
    if lang == 'en':
        herbs = Herb.query.all()
    else:
        herbs = ChineseHerb.query.all()
    categories = []
    for herb in herbs:
        if herb.category not in categories:
            categories.append(herb.category)
    result = json.dumps(categories)
    return result

@herb_dp.route('/classifications', methods=['GET'])
def get_classification():
    lang = request.args.get('lang', 'zh')
    if lang == 'en':
        herbs = Herb.query.all()
    else:
        herbs = ChineseHerb.query.all()
    classifications = []
    for herb in herbs:
        if herb.classification not in classifications:
            classifications.append(herb.classification)
    result = json.dumps(classifications)
    return result

@herb_dp.route('/search', methods=['GET'])
def get_herb_by_name():
    lang = request.args.get('lang', 'zh')
    name = request.args.get("name", "").strip()
    if not name:
        return jsonify({'error': 'No name provided'}), 400
    try:
        if lang == 'en':
            herbs = Herb.query.filter(Herb.name.ilike(f'%{name}%')).all()
        else:
            herbs = ChineseHerb.query.filter(ChineseHerb.name.ilike(f'%{name}%')).all()
        result = [{"id": herb.id, "name": herb.name, "image": herb.image} for herb in herbs]
        return jsonify(result)
    except Exception as e:
        return jsonify({'error': str(e)}), 500
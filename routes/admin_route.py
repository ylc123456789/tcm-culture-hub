import json

from flask import Blueprint, jsonify, request
from database import db, Herb, Prescription, ChinesePrescription, ChineseHerb

admin_dp = Blueprint('admin', __name__, url_prefix='/api/admin')


@admin_dp.route('/addHerb', methods=['POST'])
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

@admin_dp.route('/addPrescription', methods=['POST'])
def add_prescription():
    return

@admin_dp.route('/getHerbDetails/<int:id>', methods=['GET'])
def get_herb_detail(id):
    herb = Herb.query.filter_by(id=id).first()
    cHerb = ChineseHerb.query.filter_by(id=id).first()
    return jsonify({
        'id': id,
        'name_en': herb.name,
        'name_zh': cHerb.name,
        "category_en": herb.category,
        "origin_en": herb.origin,
        "production_regions_en": herb.production_regions,
        "properties_en": herb.properties,
        "functions_en": herb.functions,
        "image_en": herb.image,
        "classification_en": herb.classification,
        "category_zh": cHerb.category,
        "origin_zh": cHerb.origin,
        "production_regions_zh": cHerb.production_regions,
        "properties_zh": cHerb.properties,
        "functions_zh": cHerb.functions,
        "image_zh": cHerb.image,
        "classification_zh": cHerb.classification,
    })
from flask import Blueprint, jsonify, request
from database import db, Prescription

prescription_dp = Blueprint('prescription', __name__, url_prefix='/api/prescriptions')

@prescription_dp.route('/', methods=['GET'])
def get_prescriptions():
    prescriptions = Prescription.query.all()
    result = []
    for p in prescriptions:
        result.append({
            "id": p.id,
            "name": p.name,
        })
    return jsonify(result)

@prescription_dp.route('/<int:id>', methods=['GET'])
def get_prescription(id):
    prescription = Prescription.query.filter_by(id=id).first()
    if not prescription:
        return jsonify({'error': 'No prescription found'}), 404
    return jsonify({
        "id": prescription.id,
        "name": prescription.name,
        "constitute": prescription.constitute,
        "action": prescription.action,
        "indication": prescription.indication,
    })

@prescription_dp.route('/search', methods=['GET'])
def get_prescription_by_name():
    name = request.args.get('name', '').strip()  # 从查询参数获取 name
    if not name:
        return jsonify({'error': 'No name provided'}), 400
    try:
        pres = Prescription.query.filter(Prescription.name.ilike(f'%{name}%')).all()
        result = [{"id": p.id, "name": p.name} for p in pres]
        return jsonify(result)
    except Exception as e:
        return jsonify({'error': str(e)}), 500
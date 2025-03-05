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
            "constitute": p.constitute,
            "action": p.action,
            "indication": p.indication,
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
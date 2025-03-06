import json

from flask import Blueprint, jsonify, request
from database import db, Prescription, Herb

tcm_dp = Blueprint('tcm_dp', __name__, url_prefix='/api/tcm')

@tcm_dp.route('/getFuzzyPrescription', methods=['POST'])
def getFuzzyPrescription():
    data = request.get_json()
    herbs_id = data.get('herbs', [])
    prescriptions_id = []
    result = []
    for hid in herbs_id:
        herb = Herb.query.filter_by(id=hid).first()
        pre_ids = json.loads(herb.relate_prescription)
        for pid in pre_ids:
            p = Prescription.query.filter_by(id=pid).first()
            pid = p.id
            pName = p.name
            if pid not in prescriptions_id:
                prescriptions_id.append(pid)
                result.append({
                    'id': pid,
                    'name': pName
                })
    return jsonify(result)

@tcm_dp.route('/checkHerbSelection', methods=['POST'])
def checkHerbSelection():
    data = request.get_json()  # 获取请求体
    prescription_id = data.get('prescriptionId')  # 获取药方 ID
    selected_herbs = data.get('selectedHerbs', [])  # 获取用户选择的药材 ID 数组
    prescription = Prescription.query.filter_by(id=prescription_id).first()
    cons = prescription.constitute
    cons_array = cons.split(';')
    stander_cons = []
    for constitute in cons_array:
        if constitute.startswith(" "):
            c = constitute[1:]
            stander_cons.append(c)
    herbs_name = []
    for hid in selected_herbs:
        herb = Herb.query.filter_by(id=hid).first()
        hName = herb.name
        if hName not in herbs_name:
            herbs_name.append(hName)
    miss = set(stander_cons) - set(herbs_name)
    extra = set(herbs_name) - set(stander_cons)
    if len(miss) == 0 and len(extra) == 0:
        return jsonify({'result': 'success', 'message': '恭喜你，选择正确'})
    elif len(miss) > 0 and len(extra) == 0:
        return jsonify({'result': 'failure', 'message': f'缺少药材{miss}'})
    elif len(miss) == 0 and len(extra) > 0:
        return jsonify({'result': 'failure', 'message': f'药材{extra}是多余的'})
    else:
        return jsonify({'result': 'failure', 'message': f'药材{extra}是多余的并且缺少药材{miss}'})


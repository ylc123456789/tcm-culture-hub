from flask import Blueprint, jsonify, request
from database import ChatHistory, db
from openai import OpenAI


client = OpenAI(api_key="sk-6b2c67a266834cb7a373f5ee07f510ba", base_url="https://api.deepseek.com")

aichat_bp = Blueprint('aichat', __name__, url_prefix='/api/chat')


@aichat_bp.route('', methods=['GET'])
def chat():
    user_id = request.args.get('user_id', None)
    new_message = request.args.get('new_message', None)
    # data = request.get_json()
    # user_id = data.get('user_id', 1)
    # new_message = data.get('message', None)
    if not user_id:
        return jsonify({'error': 'No user id provided'}), 400
    if not new_message:
        return jsonify({'error': 'No new message provided'}), 400
    chatHistory = ChatHistory.query.filter_by(user_id=user_id).order_by(ChatHistory.created_at).all()
    messages = []
    for chat in chatHistory:
        messages.append({
            "role": chat.role,
            "content": chat.content
        })
    messages.append({
        "role": "user",
        "content": new_message
    })
    new_chat_record = ChatHistory(user_id=user_id, content=new_message, role="user")
    db.session.add(new_chat_record)
    db.session.commit()

    response = client.chat.completions.create(
        model="deepseek-chat",
        messages=messages
    )
    response_message = ChatHistory(user_id=user_id, content=response.choices[0].message.content, role=response.choices[0].message.role)
    db.session.add(response_message)
    db.session.commit()
    return jsonify({'message': response.choices[0].message.content}), 200


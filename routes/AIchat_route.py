from flask import Blueprint, jsonify, request
from database import ChatHistory, db
from config import client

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

@aichat_bp.route('/BianQue', methods=['POST'])
def BianQue():
    data = request.get_json()
    lang = data.get('lang', 'zh')
    question = data.get('question', None)

    messages = []
    if lang == 'zh':
        messages.append({
            "role": "assistant",
            "content": "假设你是扁鹊，我是一个中药爱好者，我会问你问题，请帮我解答，只用回答问题就可以，用中文"
        })
    else:
        messages.append({
            "role": "assistant",
            'content': 'Suppose you are Bian Que(扁鹊) and I am a Chinese medicine lover, I will ask you questions, '
                       'please help me answer them in english， just reply the answer'
        })
    messages.append({
        "role": "user",
        'content': question
    })
    response = client.chat.completions.create(
        model="deepseek-chat",
        messages=messages
    )
    response_message = response.choices[0].message.content
    return jsonify({'message': response_message}), 200
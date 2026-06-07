from flask import Flask, render_template, request, jsonify
from werkzeug.utils import secure_filename, redirect
import os
from flask_sqlalchemy import SQLAlchemy

basedir = os.path.abspath(os.path.dirname(__file__))

app = Flask(__name__)

app.config['SQLALCHEMY_DATABASE_URI'] = \
    'sqlite:///' + os.path.join(basedir, 'data.sqlite')
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
db = SQLAlchemy(app)


class Photos(db.Model):
    __tablename__ = 'Photos'
    id = db.Column(db.Integer, nullable=False, unique=True, primary_key=True, autoincrement=True)
    photo_name = db.Column(db.String(25), nullable=False)
    likes_number = db.Column(db.Integer, nullable=False)
    description = db.Column(db.String(50), nullable=False)
    hashtags = db.Column(db.String(25), nullable=False)
    effect = db.Column(db.String(25), nullable=False)

    def __init__(self, photo_name, description, hashtags, effect):
        self.photo_name = photo_name
        self.likes_number = 0
        self.description = description
        self.hashtags = hashtags
        self.effect = effect


class Comments(db.Model):
    __tablename__ = 'Comments'
    id = db.Column(db.Integer, nullable=False, unique=True, primary_key=True, autoincrement=True)
    photo_src = db.Column(db.String(25), nullable=False)
    comment_text = db.Column(db.Text(), nullable=False)

    def __init__(self, src, text):
        self.photo_src = src
        self.comment_text = text


@app.route('/')
def index():
    return render_template('index.html')


@app.route('/upload/photo', methods=['POST'])
def uploadFile():
    file = request.files['file']
    lastRow = db.session.query(Photos).order_by(Photos.id.desc()).first()
    fileName = str(lastRow.id + 1)
    nameParts = file.filename.split('.')
    filenameExtension = nameParts[len(nameParts) - 1]
    fileName += '.' + filenameExtension
    file.save(os.path.join("static", "img", "photos", fileName))
    description = request.form['description']
    hashtags = request.form['hashtags']
    effect = request.form['effect'] + '(' + request.form['effectLevel'] + '%)'
    row = Photos(fileName, description, hashtags, effect)
    db.session.add(row)
    db.session.commit()
    return redirect('/')


@app.route('/api/get/data', methods=['GET'])
def getData():
    js_data = []
    data_example = {}
    data_example['user'] = 'Pol'
    data_example['password'] = '123'
    js_data.append(data_example)
    return jsonify(js_data)


@app.route('/api/get/photos/all', methods=['GET'])
def getPhotos():
    js_all_photos = []
    db_photos = Photos.query.all()
    for row in db_photos:
        photo_data = {}
        photo_data['id'] = row.id
        photo_data['src'] = '../static/img/photos/' + row.photo_name
        photo_data['likes'] = row.likes_number
        photo_data['effect'] = row.effect
        photo_data['commentsNumber'] = Comments.query.filter_by(photo_src=row.photo_name).count()
        js_all_photos.append(photo_data)
    return jsonify(js_all_photos)


@app.route('/api/get/photo/data', methods=['POST'])
def getPhotoInformation():
    imageSrcParts = request.form['src'].split('/')
    imageName = imageSrcParts[len(imageSrcParts) - 1]
    imageRow = Photos.query.filter_by(photo_name=imageName).first()
    imageCommentsRows = Comments.query.filter_by(photo_src=imageName).all()
    jsImageData = {}
    jsImageData['src'] = request.form['src']
    jsImageData['effect'] = imageRow.effect
    jsImageData['description'] = imageRow.description
    jsImageData['likes'] = imageRow.likes_number
    imageComments = []
    for row in imageCommentsRows:
        imageComments.append(row.comment_text)
    jsImageData['comments'] = imageComments
    jsImageData['commentsNumber'] = len(imageComments)
    return jsonify(jsImageData)


@app.route('/api/add/photo/comments', methods=['POST'])
def uploadComment():
    photo_src = request.form['src'].split('/')
    photoName = photo_src[len(photo_src) - 1]
    commentText = request.form['comment']
    commentRow = Comments(photoName, commentText)
    db.session.add(commentRow)
    db.session.commit()
    return ''


@app.route('/api/update/photo/likes', methods=['POST'])
def getPhotoLikes():
    photo_src = request.form['src'].split('/')
    photoName = photo_src[len(photo_src) - 1]
    row = Photos.query.filter_by(photo_name=photoName).first()
    row.likes_number += 1
    db.session.commit()
    return ''


@app.route('/api/get/img/test', methods=['POST'])
def getPhotoTest():
    imageName = request.form['src']
    imageRow = Photos.query.filter_by(photo_name=imageName).first()
    js_row = {}
    js_row['id'] = imageRow.id
    js_row['src'] = imageRow.photo_name
    js_row['effect'] = imageRow.effect
    js_row['description'] = imageRow.description
    js_row['likes'] = imageRow.likes_number

    return jsonify(js_row)


if __name__ == "__main__":
    app.run()

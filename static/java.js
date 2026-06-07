//Меню 

let mainMenuTriger = document.querySelector('.menu-triger')
let mainMenuContainer = document.querySelector('.main-menu-container')

mainMenuTriger.addEventListener('click', function(){
	mainMenuContainer.classList.toggle('main-menu-opened')
})

//Мокапи фотографій
let allComments = ['Цей кадр нереально крутий! :)',
				'Ти вмієш дивувати! Кожен кадр - поєднання життєлюбності і краси',
				'Спинися мить, прекрасна ти!',
				'Просто супер! Як тобі це вдається?',
				'Це прото шедевр мистецтва',
				'В цьому штучному світі так приємно знайти щось натуральне))',
				'Клас!!!))',
				'Нереально чудово!',
				'А ти вмієш дивувати ;)',
				'Це фото так і проситься в рамочку на стіну']
let allDescriptions = ['Коли радості немає меж',
						'Любов в кожному пікселі',
						'Фото заряджене позитивом',
						'Зловив дзен',
						'Як мало потрібно для щастя',
						'Знали б ви що в мене на умі! ;)',
						'Show must go on',
						'Good vibes only',
						'My inspiration',
						'On my way to paradise',
						'Що це, якщо не любов? Х)'
						]
						
function generateRandomElement(array){
	return array[Math.floor(Math.random() * (array.length - 1))]
}

function generatePicturesDB(number){
	let pictures = []
	for(let i  = 0; i < number; i++){
		let comments = []
		for(let j = 0; j < Math.floor(Math.random() * 10); j++){
			comments.push(generateRandomElement(allComments))
		}
		let pictureExample = {
			src: `../static/img/photos/${i}.jpg`,
			likes: Math.floor(Math.random() * 200),
			effect: 'none',
			description: generateRandomElement(allDescriptions),
			comments: comments,
			commentsNumber: comments.length
		}
		pictures.push(pictureExample)
	}
	return pictures
}



function loadPpictures(){
    let xhr = new XMLHttpRequest()
    xhr.open("GET", "/api/get/photos/all")
    xhr.responseType = 'json'
    xhr.send()
    xhr.addEventListener('load', function() {
        let photos = xhr.response
        showPictures(photos)
    })

}
loadPpictures()


// Завантаження зображень на сайт

function showPictures(photosArray){
	let picturesTemplate = document.querySelector('#templatePictureExample')
	let pictureExample = picturesTemplate.content.querySelector('.pictureExample')
	let picturesContainer = document.querySelector('.picturesContainer')
	for(let i  = 0; i < photosArray.length; i++){
		let photoBlock = pictureExample.cloneNode(true)
		photoBlock.querySelector('.pictureImg').src = photosArray[i].src
		photoBlock.querySelector('.pictureImg').style.filter = photosArray[i].effect
		photoBlock.querySelector('.pictureComments').innerText = photosArray[i].commentsNumber
		photoBlock.querySelector('.pictureStars').innerText = photosArray[i].likes
		picturesContainer.append(photoBlock)
	}
}



// Відкрити зображення
function showCheckedPicture(picture){	
	let openedPictureContainer = document.querySelector('.openedPictureContainer')

	openedPictureContainer.querySelector('.openedPictureImg').src = picture.src
	openedPictureContainer.querySelector('.openedPictureImg').style.filter = picture.effect
	openedPictureContainer.querySelector('.descriptionText').innerText = picture.description
	openedPictureContainer.querySelector('.pictureComments').innerText = picture.commentsNumber
	openedPictureContainer.querySelector('.pictureStars').innerText = picture.likes
	let commentsContainer = document.querySelector('.pictureCommentsContainer')	
	let commentTamplate =  document.querySelector('#commentTemplate').content.querySelector('.commentBlock')
	for(let i = 0; i < picture.comments.length; i++){
		let comment = commentTamplate.cloneNode(true)
		comment.querySelector('.commentText').innerText = picture.comments[i]
		commentsContainer.append(comment)
	}
	openedPictureContainer.classList.remove('hidden')
}

//showCheckedPicture(picturesDB[3])

let picturesContainer = document.querySelector('.picturesContainer')
picturesContainer.addEventListener('click', function(evt){
	
	let checkedElement = evt.target

	if(checkedElement.classList.contains('pictureImg')){
		let xhr = new XMLHttpRequest()
        xhr.open("POST", "/api/get/photo/data")
        xhr.responseType = 'json'
        let formData = new FormData()
        formData.append('src', checkedElement.getAttribute('src'))
        xhr.send(formData)
        xhr.addEventListener('load', function() {
            let photoData = xhr.response
            showCheckedPicture(photoData)
        })

	}
	
})

//Закриття вікна

let  closedButton = document.querySelector('.closeButton')
let commentsContainer = document.querySelector('.pictureCommentsContainer')
let openedPictureContainer = document.querySelector('.openedPictureContainer')
closedButton.addEventListener('click', function(){
	openedPictureContainer.classList.add('hidden')
	commentsContainer.innerHTML = ""

	if(openedPictureContainer.querySelector('#checkboxGiveLike').checked){
        pictureSrc = openedPictureContainer.querySelector('.openedPictureImg').src
        let xhr = new XMLHttpRequest()
        xhr.open("POST", "/api/update/photo/likes")
        let formData = new FormData()
        formData.append('src', pictureSrc)
        xhr.send(formData)
    }
    openedPictureContainer.querySelector('#checkboxLikeImg').src = '../static/img/heart.png'
	openedPictureContainer.querySelector('#checkboxGiveLike').checked = false

})

//Форма завантаження зображення

let inputUploadFile = document.querySelector('#inputUploadFile')
inputUploadFile.addEventListener('change', function(){
	if(inputUploadFile.files[0].type.includes('image')){
		let reader = new FileReader();
		reader.readAsDataURL(inputUploadFile.files[0]);
		reader.addEventListener('load', function(){
			let uploadImage = document.querySelector('.uploadImage')
			uploadImage.src = reader.result
			let labelsEffectSettings = document.querySelectorAll('.uploadEffectPreview')
			for(let i = 0; i < labelsEffectSettings.length; i++){
				labelsEffectSettings[i].style.backgroundImage = `url(${reader.result})`
			}
			let settingsContainer = document.querySelector('.uploadImageOverlay')
			settingsContainer.classList.remove('hidden')
		})		
	} else{
		alert('Виберіть зображення!')
	}
})


let buttonCloseUpload = document.querySelector('#uploadCancel')
buttonCloseUpload.addEventListener('click', function(){
    document.querySelector('.uploadImageOverlay').classList.add('hidden')
})

let uploadEffectFieldset = document.querySelector('.uploadEffectFieldset')
uploadEffectFieldset.addEventListener('change', function(evt){
	document.querySelector('.inputActive').classList.remove('inputActive')
	document.querySelector(`[for="${evt.target.id}"]`).classList.add('inputActive')	
	setEffectLevel(evt.target.value)
	
})



// Повзунок рівня ефекту
function setEffectLevel(effect){
	let line = document.querySelector('.effectLevelLine')
	let pin = document.querySelector('.effectLevelPin')
	let progresLine = document.querySelector('.effectLevelProgresLine')
	let inputEffectLevel = document.querySelector('#effectLevel')
	let uploadImage = document.querySelector('.uploadImage')
	pin.style.left = 0
	progresLine.style.width = 0
	inputEffectLevel.value = 0
	uploadImage.style.filter = `${effect}(0)`
	pin.addEventListener('mousedown', function(evt){
		evt.preventDefault()
		document.addEventListener('mousemove', onMouseMove)
		document.addEventListener('mouseup', onMouseUp)
		function onMouseMove(evt){
			
			if(effect === 'none'){
				pin.style.left = 0
				progresLine.style.width = 0
				inputEffectLevel.value = ''
				uploadImage.style.filter = ''
			}else{
				let  newLeft = evt.clientX - line.getBoundingClientRect().left
				if(newLeft < 0){
					newLeft = 0
				}
				if(newLeft > line.offsetWidth){
					newLeft = line.offsetWidth
				}
				pin.style.left = newLeft + 'px'
				progresLine.style.width = newLeft + 'px'
				inputEffectLevel.value = Math.floor(newLeft / line.offsetWidth * 100)
				uploadImage.style.filter = `${effect}(${inputEffectLevel.value}%)`
			}
		}
		function onMouseUp(){
			document.removeEventListener('mousemove', onMouseMove)
			document.removeEventListener('mouseup', onMouseUp)
		}
		
	})
}

//Валідація форми

function changeStatusSubmitButton(active){
	let submitButton = document.querySelector('#uploadSubmit')
	if(active){
		submitButton.classList.add('active')
		submitButton.disabled = true
		console.log('button able')
	}else{
		submitButton.classList.remove('active')
		submitButton.disabled = false
		console.log('button disabled')
	}
	
}


let inputHashtags = document.querySelector('.uploadFormHashtags')
inputHashtags.addEventListener('change', function(){
	let errorMessage = document.querySelector('.uploadFormErroMessage')
	if(inputHashtags.value.includes('#')){
		let hashtagsArray = inputHashtags.value.split('#')		
		for(let i = 0; i < hashtagsArray.length; i++){			
			if(hashtagsArray[i].includes(' ')){				
				changeStatusSubmitButton(false)
				errorMessage.innerText = 'Хеш-тег не може містити пробілів!'
				return
			}
			
		}
		for(let i = 0; i < hashtagsArray.length; i++){			
			if(hashtagsArray[i].length > 20){				
				changeStatusSubmitButton(false)
				errorMessage.innerText = 'Кожен хеш-тег повинен бути довжиною не більше 20-ти символів!'
				return
			}
			
		}
		changeStatusSubmitButton(true)
		errorMessage.innerText = ''
	}else  if(inputHashtags.value === ''){
		changeStatusSubmitButton(true)
		errorMessage.innerText = ''
	}else{
		changeStatusSubmitButton(false)
		errorMessage.innerText = 'Кожен хеш-тег повинен містити символ #!'
		
	}
})

// Test
function getData(){
    let xhr = new XMLHttpRequest()
    xhr.open("GET", "/api/get/data")
    xhr.responseType = "json"
    xhr.send()

    xhr.onload = function() {
        data = xhr.response


    }


}

getData()

//Відправка коментарів

let textareaCommentText = document.querySelector('.addCommentFormText')
let buttonSentComment = document.querySelector('#sendCommentButton')

function changeStatusCommentButton(active){
    if(active){
        document.querySelector('#sendCommentButton').src = '../static/img/paper-plane_active.png'
        document.querySelector('#sendCommentButton').disabled = false
    }else{
        document.querySelector('#sendCommentButton').src = '../static/img/paper-plane.png'
        document.querySelector('#sendCommentButton').disabled = true
    }
}

textareaCommentText.addEventListener('input', function(){
    if(textareaCommentText.value !== ""){
        changeStatusCommentButton(true)
    }

})

textareaCommentText.addEventListener('blur', function(){
    if(textareaCommentText.value !== ""){
        changeStatusCommentButton(true)
    } else{
        changeStatusCommentButton(false)
    }

})

buttonSentComment.addEventListener('click', function(){

    if(buttonSentComment.disabled ==  false){
        form = document.querySelector('#addCommentForm')
        pictureSrc = document.querySelector('.openedPictureImg').src
        let xhr = new XMLHttpRequest()
        xhr.open("POST", "/api/add/photo/comments")
        let formData = new FormData(form)
        formData.append('src', pictureSrc)
        console.log(formData)
        xhr.send(formData)

            let openedPictureContainer = document.querySelector('.openedPictureContainer')
	        let commentsNumber = openedPictureContainer.querySelector('.pictureComments')
	        commentsNumber.innerText = Number(commentsNumber.innerText) + 1
            let commentTamplate =  document.querySelector('#commentTemplate').content.querySelector('.commentBlock')
		    let comment = commentTamplate.cloneNode(true)
            comment.querySelector('.commentText').innerText = form.querySelector('.addCommentFormText').value
		    commentsContainer.append(comment)
		    document.querySelector('.addCommentFormText').value = ''
            changeStatusCommentButton(false)


    }
})

//Чек-бокс  вподобань
let likeCheckboxInput = openedPictureContainer.querySelector('#checkboxGiveLike')
likeCheckboxInput.addEventListener('change', function(){
            let openedPictureContainer = document.querySelector('.openedPictureContainer')
		    let likesNumber = Number(openedPictureContainer.querySelector('.pictureStars').textContent)
		    if(likeCheckboxInput.checked){
			    openedPictureContainer.querySelector('#checkboxLikeImg').src = '../static/img/heart_checked.png'
		    	likesNumber ++
		    }else{
			    openedPictureContainer.querySelector('#checkboxLikeImg').src = '../static/img/heart.png'
			    likesNumber --
		    }
		    openedPictureContainer.querySelector('.pictureStars').textContent = likesNumber
	    })



//Тестове завдання
function loadImgTEST(){
    let xhr = new XMLHttpRequest()
    xhr.open("POST", "/api/get/img/test")
    xhr.responseType = 'json'
    let formData = new FormData()
    formData.append('src', '0.jpg')
    xhr.send(formData)
    xhr.addEventListener('load', function() {
        let photos = xhr.response
        console.log('test')
        console.log(photos)

    })

}

loadImgTEST()
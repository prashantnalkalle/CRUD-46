const cl = console.log;
const inputform = document.getElementById('inputform')
const title = document.getElementById('title')
const completed = document.getElementById('completed')
const userId = document.getElementById('userId')
const addtodo = document.getElementById('addtodo')
const updatetodo = document.getElementById('updatetodo')
const spinner = document.getElementById('spinner')

let todoArr =[]

let Base_url ='https://crud-b-21-default-rtdb.asia-southeast1.firebasedatabase.app'



function snackbar(msg,icon){
    swal.fire({
        title : msg,
        icon : icon,
        timer : 3000
    })
}

function getconfiramation(msg){
    return Swal.fire({
    title: msg,
    text: "You won't be able to revert this!",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#3085d6",
    cancelButtonColor: "#d33",
    confirmButtonText: "Yes, delete it!"
    })
}

function setIcon(res){
    return res.toString() == 'true' ? '<i class="fa-regular fa-circle-check fa-2x text-success"></i>' : `<i class="fa-regular fa-circle-xmark fa-2x text-danger"></i>`
}

async function gettodos(){
    try{
        spinner.classList.remove('d-none')
        let postURl = `${Base_url}/todos.json`
        let config_obj ={
            method : "GET",
            body : null,
            headers : {
                "Content-Type" : "Application/json",
                Auth  : "Token"
            }
        }

        let res = await fetch(postURl,config_obj)
        if(res.ok){
            let data = await res.json()
            for (const key in data) {
               todoArr.unshift({...data[key],id:key})
            }

            createRows(todoArr)
        }

    }
    catch(err){
        snackbar(err,'error')
    }
    finally{
        spinner.classList.add('d-none')
    }
}

gettodos()

function createRows(arr){
    let result = ``
    arr.forEach((ele,i) => {
        result+=`<tr id=${ele.id}>
					<td>${todoArr.length - i}</td>
					<td>${ele.title}</td>
					<td>${setIcon(ele.completed)}</td>
					<td><i role="button" class="fa-solid fa-file-pen fa-2x text-success" onclick="onEdit(this)"></i></td>
					<td><i role="button" class="fa-regular fa-trash-can fa-2x text-danger" onclick="onRemove(this)"></i></td>
				</tr>`
    });

    const todocontainer = document.getElementById('todocontainer')
    todocontainer.innerHTML =result

}
async function onsubmithandl(ele) {
    try{
        spinner.classList.remove('d-none')
        ele.preventDefault()
        let newtodo ={
            title : title.value,
            completed : completed.value,
            userId : userId.value
        }

        let postURl = `${Base_url}/todos.json`
        let config_obj ={
            method : "POST",
            body : JSON.stringify(newtodo),
            headers :{
                "Content-Type" : "Application/json",
                Auth : "Token"
            }
        }

        let res = await fetch(postURl,config_obj)
        if(res.ok){
            let data = await res.json()
            newtodo.id = data.name
            todoArr.unshift(newtodo)
            createNewRow(newtodo)
        }

    }
    catch(err){
        snackbar(err,'error')
    }
    finally{
        spinner.classList.add('d-none')
    }
}
function createNewRow(res){
    let tr = document.createElement('tr')
    tr.id = res.id
    tr.innerHTML = `<td>${todoArr.length}</td>
					<td>${res.title}</td>
					<td>${setIcon(res.completed)}</td>
					<td><i role="button" class="fa-solid fa-file-pen fa-2x text-success" onclick="onEdit(this)"></i></td>
					<td><i role="button" class="fa-regular fa-trash-can fa-2x text-danger" onclick="onRemove(this)"></i></td>
				`

    const todocontainer = document.getElementById('todocontainer')
    todocontainer.prepend(tr)
    inputform.reset()

    snackbar(`The New Todo Id ${res.id} Is Added Successfully`,'success')


}
async function onEdit(ele) {
    try{
        spinner.classList.remove('d-none')
        let editId = ele.closest('tr').id
        localStorage.setItem('EditId',editId)

        let editUrl = `${Base_url}/todos/${editId}.json`
        let config_obj ={
            method : "GET",
            body : null,
            headers:{
                "Content-Type"  :"Application/json",
                Auth : "Token"
            }
        }

        let res = await fetch(editUrl,config_obj)
        if(res.ok){
            let data = await res.json()

            fetchdata(data)
        }

    }
    catch(err){
        snackbar(err,'error')
    }
    finally{
        spinner.classList.add('d-none')
    }
}
function fetchdata(res){
    title.value = res.title
    completed.value = res.completed
    userId.value = res.userId

    addtodo.classList.add('d-none')
    updatetodo.classList.remove('d-none')

    inputform.scrollIntoView({
        behavior : 'smooth',
        block : 'start'
    })


}
async function onupdatehandl () {
    try{
        spinner.classList.remove('d-none')
        let updateId = localStorage.getItem('EditId')

        let updateObj ={
            title : title.value,
            completed : completed.value,
            userId : userId.value,
            id : updateId
        }
        let updatUrl = `${Base_url}/todos/${updateId}.json`

        let config_obj = {
            method : 'PUT',
            body : JSON.stringify(updateObj),
            headers :{
                "Content-Type" : "Application/json",
                Auth : "Token"
            }
        }

        let res = await fetch(updatUrl,config_obj)
        if(res.ok){
            let data = await res.json()

            updateOnUi(data)
        }


    }
    catch(err){
        snackbar(err,'error')
    }
    finally{
        spinner.classList.add('d-none')
    }
}

function updateOnUi(res){
    let tr = document.getElementById(res.id).children
    tr[1].innerHTML = res.title
    tr[2].innerHTML = setIcon(res.completed)

    addtodo.classList.remove('d-none')
    updatetodo.classList.add('d-none')

    snackbar(`The Todo With ID ${res.id} Is Updated Successfully`,'success')

    let row = document.getElementById(res.id)
    row.scrollIntoView({
        behavior : "smooth",
        block : 'center'
    })

    row.classList.add('highlight')
    setTimeout(() => {
        row.classList.remove('highlight')
    }, 4000);

}

async function onRemove (ele) {
    try{
        spinner.classList.remove('d-none')
        let removeId = ele.closest('tr').id
        let confirm = await getconfiramation(`Are You Sure You Want To Remove Todo With Id ${removeId}?`)

        if(confirm.isConfirmed){
            let removeUrl = `${Base_url}/todos/${removeId}.json`

            let config_obj = {
                method : "DELETE",
                body : null,
                headers :{
                    "Content-Type" : "Application/json",
                    Auth : "Token"
                }
            }

            let res = await fetch(removeUrl,config_obj)
            if(res.ok){
                let data = await res.json()
                todoArr.pop()
                document.getElementById(removeId).remove()

                let alltr = document.querySelectorAll("#todocontainer tr")

                alltr.forEach((ele,i)=>{
                    ele.firstElementChild.innerHTML = todoArr.length -i
                })

                snackbar(`The Todo Item With Id ${removeId} Is Removed`,'success')
            }

        }
    }
    catch(err){
        snackbar(err,'error')

    }
    finally{
        spinner.classList.add('d-none')
    }
}

inputform.addEventListener('submit',onsubmithandl)
updatetodo.addEventListener('click',onupdatehandl)
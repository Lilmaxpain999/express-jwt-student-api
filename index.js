const express = require('express')
const jwt = require('jsonwebtoken')
let students = require('./Students')

const app = express()
app.use(express.json())
app.use(express.urlencoded({extended: true}))

const registered_users = []

app.post('/api/register', (req,res) => {
    const new_user = {
        name : req.body.name,
        email : req.body.email,
        password : req.body.password
    }

    if(!new_user.email || !new_user.name || !new_user.password) {
        res.sendStatus(400) // Bad Request
    } else {
        registered_users.push(new_user)
        res.status(200).json({message : "Registered Successfully", new_user})
    }
})

app.post('/api/login', (req,res) => {
    const new_user = {
        name : req.body.name,
        email : req.body.email,
        password : req.body.password
    }

    const user = registered_users.find(u => u.name === new_user.name && u.email === new_user.email && u.password === new_user.password)

    if(user) {
        jwt.sign({user : new_user} , 'secretkey', {expiresIn : '1h'}, (err,token) => {
            if (err) {
                return res.sendStatus(404).json({message : "User Not Registered"})
            }
            res.json({message : "Login Successful", token})
        })
    } else {
        return res.json({message : "Invalid Credentials"})
    }
})

app.get('/api/students',verifyToken ,(req,res) => {
    jwt.verify(req.token, 'secretkey', (err) => {
        if (err) {
            return res.sendStatus(403)
        } 

        res.status(200).json(students)
        
    })
})

app.get('/api/students/:id', verifyToken, (req,res) => {
    jwt.verify(req.token, 'secretkey', (err) => {

        if (err) {
            return res.sendStatus(403)
        } 
        const student = students.find(s => s.id === Number(req.params.id))

        if(!student){
            return res.status(404).json({message : "Student Not Found"})
        }
        res.status(200).json({student})
    })
})

app.post('/api/register_student',verifyToken, (req,res) => {
    jwt.verify(req.token, 'secretkey', (err) => {
        if (err) {
            return res.sendStatus(403)
        } 
        const newStudent = {
            id : students.length + 1,
            name : req.body.name,
            level : req.body.level,
            department : req.body.department,
            faculty : req.body.faculty,
            cgpa : req.body.cgpa
        }

        if(!newStudent.name || !newStudent.level || !newStudent.department || !newStudent.faculty || !newStudent.cgpa){
            return res.status(400).json({message : "Incomplete Entry, please try again"})
        }
        students.push(newStudent)
        res.status(200).json({messge : "Student Created Successfully", newStudent})
    })
})

app.put('/api/students/:id', verifyToken, (req,res) => {
    jwt.verify(req.token, 'secretkey', (err) => {

        if (err) {
            return res.sendStatus(403)
        } 
        const student = students.find(s => s.id === Number(req.params.id))
        
        if(!student) {
            return res.status(404).json({message : "Student Not Found"})
        }

        student.name = req.body.name || student.name
        student.level = req.body.level || student.level
        student.department = req.body.department || student.department
        student.faculty = req.body.faculty || student.faculty
        student.cgpa = req.body.cgpa || student.cgpa

        res.status(200).json({message : "Student Updated Successfully", student})
    })
})

app.delete('/api/students/:id', verifyToken ,(req,res) => {
    jwt.verify(req.token, 'secretkey', (err) => {

        if (err) {
            return res.sendStatus(403)
        } 
        const student = students.find(s => s.id === Number(req.params.id))

        if (student) {
            students = students.filter(s => s.id !== Number(req.params.id))
            res.status(200).json({message : "Student Deleted Successfully", students})
        }
        res.sendStatus(404).json({message : "Student Not Found"})
    })
    
})

function verifyToken(req,res,next){
    const bearerheader = req.headers["authorization"]
    if(typeof bearerheader !== "undefined"){
        const bearerToken = bearerheader.split(' ')[1]
        req.token = bearerToken
        next()
    } else {
        res.sendStatus(403)
    }
}

app.listen(4040, () => {
    console.log("Server Running on Port 4040")
})
const express = require("express");
const mongoose = require("mongoose");
require("dotenv").config();

const app = express();
app.use(express.json());

/* ---------------- MongoDB Connection ---------------- */

mongoose.connect(process.env.MONGO_URI)
.then(() => console.log("MongoDB Connected"))
.catch(err => console.log(err));

/* ---------------- Contact Schema ---------------- */

const contactSchema = new mongoose.Schema({

    fullName: {
        type: String,
        required: true
    },

    email: {
        type: String,
        required: true,
        unique: true
    },

    phone: {
        type: String,
        required: true
    },

    company: {
        type: String,
        required: true
    },

    jobTitle: {
        type: String,
        required: true
    },

    address: {
        type: String,
        required: true
    },

    status: {
        type: String,
        enum: ["Active","Inactive"],
        default: "Active"
    },

    dateAdded: {
        type: Date,
        default: Date.now
    }

},{timestamps:true});

const Contact = mongoose.model("Contact", contactSchema);

/* ---------------- CREATE Contact ---------------- */

app.post("/contacts", async(req,res)=>{

    try{

        const contact = new Contact(req.body);
        const savedContact = await contact.save();

        res.status(201).json(savedContact);

    }catch(error){

        res.status(400).json({message:error.message});

    }

});

/* ---------------- GET All Contacts ---------------- */

app.get("/contacts", async(req,res)=>{

    try{

        const contacts = await Contact.find();

        res.status(200).json(contacts);

    }catch(error){

        res.status(500).json({message:error.message});

    }

});

/* ---------------- GET Contact By ID ---------------- */

app.get("/contacts/:id", async(req,res)=>{

    try{

        const contact = await Contact.findById(req.params.id);

        if(!contact)
            return res.status(404).json({message:"Contact not found"});

        res.status(200).json(contact);

    }catch(error){

        res.status(500).json({message:error.message});

    }

});

/* ---------------- UPDATE Contact ---------------- */

app.put("/contacts/:id", async(req,res)=>{

    try{

        const updatedContact = await Contact.findByIdAndUpdate(
            req.params.id,
            req.body,
            {new:true}
        );

        if(!updatedContact)
            return res.status(404).json({message:"Contact not found"});

        res.status(200).json(updatedContact);

    }catch(error){

        res.status(400).json({message:error.message});

    }

});

/* ---------------- DELETE Contact ---------------- */

app.delete("/contacts/:id", async(req,res)=>{

    try{

        const deletedContact = await Contact.findByIdAndDelete(req.params.id);

        if(!deletedContact)
            return res.status(404).json({message:"Contact not found"});

        res.status(200).json({message:"Contact deleted"});

    }catch(error){

        res.status(500).json({message:error.message});

    }

});

/* ---------------- SEARCH Contact ---------------- */

app.get("/contacts/search", async(req,res)=>{

    try{

        const {name,company} = req.query;

        let query = {};

        if(name){
            query.fullName = {$regex:name,$options:"i"};
        }

        if(company){
            query.company = company;
        }

        const contacts = await Contact.find(query);

        res.status(200).json(contacts);

    }catch(error){

        res.status(500).json({message:error.message});

    }

});

/* ---------------- Server Start ---------------- */

const PORT = process.env.PORT || 5000;

app.listen(PORT, ()=>{
    console.log(`Server running on port ${PORT}`);
});
import express from "express";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import path from "node:path";

const _dirname = dirname(fileURLToPath(import.meta.url));
const postDir = path.join(_dirname, "data")
const app = express();
const port = 3000;

function loopThroughdir(directory){
    let filesData = [];
    const postFiles =  fs.readdirSync(directory);
        
        postFiles.forEach(file => {
            filesData.push(JSON.parse(fs.readFileSync(path.join(directory, file))));
        
        });
        return filesData;
}

app.use(express.static("public"));
app.use(express.urlencoded({extended:true}));

app.get("/", (req, res)=>{
    
    const posts = loopThroughdir(postDir);
    res.render("index.ejs", {page: "home", posts});
    console.log(posts);
});
app.get("/myblog", (req, res)=>{
    res.render("myblog.ejs", {page:"blogs"});
});
app.get("/about", (req, res)=>{
    res.render("about.ejs", {page: "about"});
});
app.post("/create", (req, res)=>{
    const id =Date.now();
    const dateCreated = new Date();
    req.body.id = id;
    req.body.dateCreated = dateCreated;
    const blogData = JSON.stringify(req.body); 
    fs.writeFileSync(`data/${id}.json`, blogData, (err) => {
    if (err) {
        console.error('Error writing to file:', err);
    } else {
        console.log('File written successfully!');
    }
    
}); 
res.redirect("/");
});
app.get("/editpage",(req,res)=>{
    const posts = loopThroughdir(postDir);
    res.render("edit.ejs", {page:undefined, posts});
});
app.post("/edit", (req,res)=>{
    
    let postToEdit =  req.body;
    res.render("editBlog.ejs",{page:undefined, postToEdit})
});
app.post("/updateBlog", (req,res)=>{
   const postToUpdate = req.body;
    postToUpdate.dateCreated = new Date();
    
    
    fs.writeFileSync(`data/${postToUpdate.id}.json`, JSON.stringify(postToUpdate),(err) => {
    if (err) {
        console.error('Error writing to file:', err);
    } else {
        console.log('File written successfully!');
    }
   
});
     res.redirect("/");
});
app.post("/delete",(req, res)=>{
    console.log(req.body.id);
    fs.rm(`data/${req.body.id}.json`, (err) => {
        if (err) {
            console.error('Error deleting file:', err);
            return;
        }
        console.log('File deleted successfully');
    });
    res.redirect("/")
});
app.listen(port, ()=>{
    console.log(`Listening on port ${port}.`);
});


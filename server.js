const express = require("express");
const fs = require("fs");
const {
    EmbedBuilder
} = require("discord.js");


const app = express();

app.use(express.json());


app.post("/donation", async (req,res)=>{


    const {
        donor,
        receiver,
        amount
    } = req.body;



    if(!donor || !receiver || !amount){

        return res.status(400).json({
            error:"Missing data"
        });

    }



    let users=[];


    if(fs.existsSync("./database/users.json")){

        users = JSON.parse(
            fs.readFileSync("./database/users.json")
        );

    }



    let donorData =
    users.find(
        x=>x.robloxId == donor
    );


    let receiverData =
    users.find(
        x=>x.robloxId == receiver
    );



    if(donorData){

        donorData.donated =
        (donorData.donated || 0)
        + Number(amount);

    }


    if(receiverData){

        receiverData.received =
        (receiverData.received || 0)
        + Number(amount);

    }



    fs.writeFileSync(

        "./database/users.json",

        JSON.stringify(users,null,4)

    );



    const channel =
    global.client.channels.cache.get(
        "CHANNEL_ID_HERE"
    );



    if(channel){


        const embed =
        new EmbedBuilder()

        .setColor("Gold")

        .setTitle("💸 New Donation!")

        .addFields(

        {
            name:"👤 Donor",
            value:`${donor}`
        },

        {
            name:"🎁 Receiver",
            value:`${receiver}`
        },

        {
            name:"💰 Amount",
            value:`${amount} Robux`
        }

        )

        .setTimestamp();



        channel.send({
            embeds:[embed]
        });


    }



    res.json({
        success:true
    });


});



app.listen(3000,()=>{

console.log(
"🌐 Donation API running on port 3000"
);

});
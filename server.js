const express = require("express");
const axios = require("axios");
const { createClient } = require("@supabase/supabase-js");

require("dotenv").config();

const app = express();

app.use(express.json());

const PORT = process.env.PORT || 3000;

const DISCORD_WEBHOOK = process.env.DISCORD_WEBHOOK;
const API_SECRET = process.env.API_SECRET;

const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_KEY
);



app.post("/donation", async (req, res) => {

    try {


        // Security
        if (req.body.secret !== API_SECRET) {

            return res.status(403).json({
                success:false,
                error:"Unauthorized"
            });

        }



        const {
            donor,
            donorName,
            receiver,
            receiverName,
            amount
        } = req.body;



        if(!donor || !receiver || !amount){

            return res.status(400).json({
                success:false,
                error:"Missing data"
            });

        }



        // Save donor
        await supabase
        .from("users")
        .upsert({
            roblox_id: Number(donor),
            username: donorName
        });



        // Save receiver
        await supabase
        .from("users")
        .upsert({
            roblox_id: Number(receiver),
            username: receiverName
        });



        // Update donor donated

        const { data: donorData } =
        await supabase
        .from("users")
        .select("donated")
        .eq("roblox_id", Number(donor))
        .single();



        await supabase
        .from("users")
        .update({
            donated:
            (donorData?.donated || 0)
            + Number(amount)
        })
        .eq("roblox_id", Number(donor));




        // Update receiver received

        const { data: receiverData } =
        await supabase
        .from("users")
        .select("received")
        .eq("roblox_id", Number(receiver))
        .single();



        await supabase
        .from("users")
        .update({
            received:
            (receiverData?.received || 0)
            + Number(amount)
        })
        .eq("roblox_id", Number(receiver));





        // Avatar

        let avatar = "";

        try {

            const avatarResponse = await axios.get(
            `https://thumbnails.roblox.com/v1/users/avatar-headshot?userIds=${donor}&size=420x420&format=Png&isCircular=false`
            );


            avatar =
            avatarResponse.data.data[0].imageUrl;


        } catch(err){

            console.log("Avatar error:",err.message);

        }




        // Discord

        const embed = {

            username:"Donation Bot",

            embeds:[

                {

                    title:"💰 HUGE DONATION!",

                    color:16766720,


                    author:{
                        name:donorName,
                        icon_url:avatar
                    },


                    thumbnail:{
                        url:avatar
                    },


                    fields:[

                        {
                            name:"👤 Donor",
                            value:
                            `${donorName}\nID: ${donor}`
                        },

                        {
                            name:"🎁 Receiver",
                            value:
                            `${receiverName}\nID: ${receiver}`
                        },

                        {
                            name:"💸 Amount",
                            value:
                            `${Number(amount).toLocaleString()} Robux`
                        }

                    ],


                    footer:{
                        text:"Donation System"
                    },


                    timestamp:new Date()

                }

            ]

        };




        await axios.post(
            DISCORD_WEBHOOK,
            embed
        );



        console.log("Donation saved and sent");



        res.json({
            success:true
        });



    } catch(err){


        console.log(err.message);


        res.status(500).json({
            success:false
        });


    }

});




app.get("/",(req,res)=>{

    res.send("Donation API Online");

});




app.listen(PORT,()=>{

    console.log(
        "API running on " + PORT
    );

});
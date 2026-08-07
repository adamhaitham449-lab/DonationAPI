const express = require("express");
const axios = require("axios");
require("dotenv").config();

const app = express();

app.use(express.json());


const PORT = process.env.PORT || 3000;

const DISCORD_WEBHOOK = process.env.DISCORD_WEBHOOK;
const API_SECRET = process.env.API_SECRET;



app.post("/donation", async (req, res) => {

    try {


        // Security Check
        if (req.body.secret !== API_SECRET) {

            return res.status(403).json({
                success: false,
                error: "Unauthorized"
            });

        }



        const {
            donor,
            donorName,
            receiver,
            receiverName,
            amount
        } = req.body;



        // Get Roblox Avatar
        let avatar = "";

        try {

            const avatarResponse = await axios.get(
                `https://thumbnails.roblox.com/v1/users/avatar-headshot?userIds=${donor}&size=420x420&format=Png&isCircular=false`
            );


            avatar = avatarResponse.data.data[0].imageUrl;


        } catch (err) {

            console.log("Avatar error:", err.message);

        }




        const embed = {

            username: "Donation Bot",

            embeds: [

                {

                    title: "💰 HUGE DONATION!",

                    color: 16766720,


                    author: {

                        name: donorName,

                        icon_url: avatar

                    },


                    thumbnail: {

                        url: avatar

                    },


                    fields: [

                        {

                            name: "👤 Donor",

                            value: `${donorName}\nID: ${donor}`

                        },


                        {

                            name: "🎁 Receiver",

                            value: `${receiverName}\nID: ${receiver}`

                        },


                        {

                            name: "💸 Amount",

                            value: `${Number(amount).toLocaleString()} Robux`

                        }

                    ],



                    footer: {

                        text: "Donation System"

                    },


                    timestamp: new Date()

                }

            ]

        };





        await axios.post(

            DISCORD_WEBHOOK,

            embed

        );




        console.log("Donation sent with avatar");



        res.json({

            success: true

        });




    } catch (err) {


        console.log(err.message);



        res.status(500).json({

            success:false

        });


    }


});





app.get("/", (req,res)=>{

    res.send("Donation API Online");

});





app.listen(PORT,()=>{

    console.log("API running on " + PORT);

});
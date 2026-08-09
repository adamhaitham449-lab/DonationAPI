const axios = require("axios");

module.exports = async (req, res) => {

    if (req.method !== "POST") {
        return res.status(405).json({
            error: "Method not allowed"
        });
    }

    const {
        donor,
        donorName,
        receiver,
        receiverName,
        amount,
        secret
    } = req.body;


    if (secret !== process.env.API_SECRET) {
        return res.status(403).json({
            success:false,
            error:"Unauthorized"
        });
    }


    const avatar = `https://thumbnails.roblox.com/v1/users/avatar-headshot?userIds=${donor}&size=420x420&format=Png&isCircular=false`;

    let avatarUrl = "";

    try {

        const response = await axios.get(avatar);

        avatarUrl = response.data.data[0].imageUrl;

    } catch(e){

        console.log("Avatar error");

    }


    const embed = {

        username:"Donation Bot",

        embeds:[
            {
                title:"💰 HUGE DONATION!",

                color:16766720,

                author:{
                    name:donorName,
                    icon_url:avatarUrl
                },

                thumbnail:{
                    url:avatarUrl
                },

                fields:[
                    {
                        name:"👤 Donor",
                        value:`${donorName}\nID: ${donor}`
                    },
                    {
                        name:"🎁 Receiver",
                        value:`${receiverName}\nID: ${receiver}`
                    },
                    {
                        name:"💸 Amount",
                        value:`${amount} Robux`
                    }
                ],

                timestamp:new Date()
            }
        ]

    };


    await axios.post(
        process.env.DISCORD_WEBHOOK,
        embed
    );


    res.json({
        success:true
    });

};
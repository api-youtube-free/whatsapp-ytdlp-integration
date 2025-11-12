const { Client, LocalAuth, MessageMedia } = require('whatsapp-web.js');
const path = require('path');
const fs = require('fs')
const { YtDlp } = require('ytdlp-nodejs');
const ytdlp = new YtDlp({
    ffmpegPath: './ffmpeg-master-latest-win64-gpl/bin/ffmpeg.exe'

})
const client = new Client({
    
});
const qrcode = require('qrcode-terminal')
client.on('ready', () => console.log('✅ WhatsApp listo!'));
const searchYoutube = (query) => new Promise(async (resolve, reject) => {
    try {

        const results = await ytdlp.getInfoAsync(`ytsearch5:${query}`)
        resolve(results.entries)
    } catch (error) {
        reject(error)
    }
})
let songResults = []
client.on('message_create', async (msg) => {
    const chat = await msg.getChat()
    if (!chat.isGroup && msg.author == "18301459677407@lid") {
        if (msg.body.startsWith('!escuchar')) {
            const searchArgs = msg.body.split(' ')
            const search = searchArgs.splice(1).join(" ")
            const results = await searchYoutube(search)
            msg.reply(`Elige que cancion quieres escuchar 🎧\n
            ${(results.map((e, index) => (
                (index > 0 ? `\n\n` : '') + `*${index + 1}* - ${e.title}`
            )))}
                `)
            songResults = results

        }
        if (!isNaN(msg.body) && msg.body <= songResults) {
            const selectedSong = songResults[msg.body - 1]
            const outputPath = `${selectedSong.title}.mp3`
            const audioPath = path.resolve(__dirname,outputPath)
            const rt = await ytdlp.downloadAsync(selectedSong.url, {
                format: {
                    filter: 'audioonly',
                    type: 'mp3',

                },
                output:outputPath
            })
            const media = MessageMedia.fromFilePath(audioPath)
            await msg.reply(media)
            fs.unlinkSync(outputPath)

        }
        if (msg.body === "!testaudio") {
  }
    }

})
client.on('qr',(qr)=>{
    qrcode.generate(qr,{small:true},qr =>{
        console.log(qr)
    })
})
client.initialize();
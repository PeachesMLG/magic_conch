import {AttachmentBuilder, Client, Events, GatewayIntentBits, Message} from "discord.js";
import {execa} from "execa";
import dotenv from "dotenv";
import path from "path";
import {fileURLToPath} from "url";

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildMessages,
    ],
});

function escapeDrawtext(text: string): string {
    return text.replace(/\\/g, "\\\\").replace(/'/g, "'\\\\\\''").replace(/:/g, "\\:");
}

async function generateConchGif(question: string, answer: string): Promise<Buffer> {
    const inputPath = path.join(__dirname, "conch_small.gif");
    const fontPath = path.join(__dirname, "fonts", "impact.ttf");
    const safeQuestion = escapeDrawtext(question);
    const safeAnswer = escapeDrawtext(answer);

    const { stdout } = await execa("ffmpeg", [
    "-y",
    "-i", inputPath,
    "-vf",
    `drawtext=fontfile=${fontPath}:
     text='${safeQuestion}':
     x=(w-text_w)/2:
     y=10:
     fontsize=18:
     fontcolor=white:
     borderw=2:
     bordercolor=black:
     enable='between(n,0,30)',
     drawtext=fontfile=${fontPath}:
     text='${safeAnswer}':
     x=(w-text_w)/2:
     y=h-text_h-10:
     fontsize=32:
     fontcolor=white:
     borderw=2:
     bordercolor=black:
     enable='gte(n,52)'`
     .replace(/\n/g, ""),
     "-f", "gif",
     "pipe:1",
    ], { encoding: "buffer" });

    return Buffer.from(stdout);
}

client.once(Events.ClientReady, () => {
    console.log(`Logged in as ${client.user?.tag}!`);
});

client.on(Events.MessageCreate, async (message: Message) => {
    if (message.author.bot) return;

    if (!client.user || !message.content.includes(`<@${client.user.id}>`)) return;

    const question = message.content.replace(`<@${client.user.id}>`, "").trim().toUpperCase();
    if (!question) {
        await message.reply("You need to ask the Magic Conch a question!");
        return;
    }

    const answers = [
        "YES",
        "YES",
        "YES",
        "CERTAINLY",
        "NO",
        "NO",
        "NO",
        "ABSOLUTELY NOT",
        "MAYBE SOME DAY",
        "MAYBE SOME DAY",
    ];
    const answer = answers[Math.floor(Math.random() * answers.length)];

    try {
        if ("sendTyping" in message.channel) await message.channel.sendTyping();
        const gifBuffer = await generateConchGif(question, answer);
        const attachment = new AttachmentBuilder(gifBuffer, { name: "conch.gif" });
        await message.reply({ files: [attachment] });
    } catch (error) {
        console.error("Error generating gif:", error);
        await message.reply("The Magic Conch is not responding right now...");
    }
});

await client.login(process.env.DISCORD_TOKEN).catch((error) => {
    console.error("Error logging in:", error);
});

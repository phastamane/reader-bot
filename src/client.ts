import { TelegramClient, html } from '@mtcute/node'

const tg = new TelegramClient({
  apiId: 
  22440753,
  apiHash: '7c52c367eb34036cda445f6a94b497b2'
})

const self = await tg.start({})
console.log(`Logged in as ${self.displayName}`)

await tg.sendText('self', html`Hello from <b>mtcute</b>!`)
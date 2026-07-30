const self = await tg.start({})
const chanelId = await tg.getChat('temalebedev').then((res) => res.id)
const messages = await tg.getHistory(chanelId, { limit: 20 })
try {
  const jsonString = JSON.stringify(messages, null, 2)
  await fs.writeFile('messages.json', jsonString, 'utf-8')
} catch (error) {
  console.log(error)
}
console.log(`Logged in as ${self.displayName}`)

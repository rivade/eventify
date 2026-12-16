import Footer from './components/layout/footer'
import ChatWidget from './components/chat/chat-widget'
import Header from './components/layout/header'
import Router from './routes/router'


function App() {
  return (
    <div className="flex min-h-screen flex-col bg-cream">
      <Header />
      <main className="flex-1">
        <Router />
      </main>
      <Footer />
      <ChatWidget />
    </div>
  )
}

export default App

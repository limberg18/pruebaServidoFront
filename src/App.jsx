import { Route, Routes } from 'react-router-dom'
import './App.css'
import Login from './componentes/Login'
import Principal from './componentes/Principal'

function App() {
 // return <Principal />
   return (   
     <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/principal" element={<Principal />} />
    </Routes>)
}

export default App

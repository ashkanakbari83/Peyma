import React from 'react'
import {createRoot} from 'react-dom/client'
import App from './App.jsx'
import './fonts.css'
import './styles.css'
import './plan.css'
if('serviceWorker' in navigator&&import.meta.env.PROD)addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}))
createRoot(document.getElementById('root')).render(<App/>)

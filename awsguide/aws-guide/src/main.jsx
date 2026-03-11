import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import AWS from './templates/aws.jsx'
import K8S from "./templates/k8s2.jsx"
import Jenkins from "./templates/jenkins.jsx"

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AWS />
    <App />
    <K8S />
    <Jenkins />
  </StrictMode>,
)

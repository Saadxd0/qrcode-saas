import React from 'react'

const Footer = () => {
  return (
    <footer className="site-footer">
      <div className="site-container flex flex-col md:flex-row items-center justify-between">
        <div className="mb-4 md:mb-0">
          <span className="font-semibold text-lg text-purple-600">QRGenius</span>
          <div className="muted"> — Simple QR codes, serious analytics</div>
        </div>

        <div className="flex gap-6 items-center">
          <a href="/pricing" className="hover:text-purple-600">Pricing</a>
          <a href="/register" className="hover:text-purple-600">Sign up</a>
          <a href="/login" className="hover:text-purple-600">Login</a>
        </div>
      </div>
    </footer>
  )
}

export default Footer

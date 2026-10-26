import './notch.css'

export const metadata = { title: 'Notchage' }

export default function NotchLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang='en'>
      <body>{children}</body>
    </html>
  )
}

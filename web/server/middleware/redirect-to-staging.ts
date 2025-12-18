export default defineEventHandler((event) => {
  const host = getHeader(event, 'host') || ''
  
  // Check if the request is coming from the production domain
  const productionDomains = [
    'judahsullivan.dev',
    'www.judahsullivan.dev'
  ]
  
  const isProductionDomain = productionDomains.some(domain => 
    host === domain || host.endsWith(`.${domain}`)
  )
  
  // If it's the production domain, redirect to staging
  if (isProductionDomain) {
    const url = getRequestURL(event)
    const stagingUrl = `https://my-website-staging.vercel.app${url.pathname}${url.search}`
    
    return sendRedirect(event, stagingUrl, 302)
  }
})

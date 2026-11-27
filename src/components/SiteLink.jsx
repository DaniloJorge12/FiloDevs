import { siteUrl } from '../services/navigation.js'

export default function SiteLink({ to, ...props }) {
  return <a href={siteUrl(to)} data-site-link="" {...props} />
}

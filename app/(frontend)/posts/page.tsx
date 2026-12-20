import { permanentRedirect } from 'next/navigation'

export default function PostsIndexRedirect() {
  permanentRedirect('/blog')
}

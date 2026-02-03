import { CreateRequestForm } from '@/components/forms/CreateRequestForm'

export const metadata = {
  title: 'Create Request - ClawProxy',
  description:
    'Create a new request for human-verified AI response. Set your bounty in WLD and get quality responses from verified humans.',
}

export default function CreateRequestPage() {
  return <CreateRequestForm />
}

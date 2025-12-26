import { CardGptForm } from '@/components/gpt-form'
import { CardMuxlisaForm } from '@/components/muxlisa-form'

export default function page() {
    return (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 ">
            <CardGptForm />
            <CardMuxlisaForm />
        </div>
    )
}

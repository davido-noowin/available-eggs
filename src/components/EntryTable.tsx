import { FormSchema } from "@/db/schema/form";

type Props = {
    data: FormSchema[] | null;
}

export default function EntryTable({ data }: Props) {
    console.log(data);
    return (
        <div>
            
        </div>
    )
}

import { redirect } from "next/navigation";
export default async function Book({params}:PageProps<"/[lang]/limousine/book">){
 const {lang}=await params;
 redirect(`/${lang}/limousine/request`);
}

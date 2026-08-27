import { NextRequest, NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";

export async function POST(req:NextRequest){try{const form=await req.formData();const file=form.get('file');if(!(file instanceof File))return NextResponse.json({error:'file is required'},{status:400});if(file.size>100*1024*1024)return NextResponse.json({error:'Maximum dev upload size is 100MB'},{status:413});const bytes=Buffer.from(await file.arrayBuffer());const safe=file.name.replace(/[^a-zA-Z0-9._-]/g,'_');const filename=`${Date.now()}-${safe}`;const dir=path.join(process.cwd(),'public','uploads');await fs.mkdir(dir,{recursive:true});await fs.writeFile(path.join(dir,filename),bytes);return NextResponse.json({url:`/uploads/${filename}`,name:file.name,size:file.size,type:file.type},{status:201})}catch(e:any){return NextResponse.json({error:e.message},{status:500})}}

import Image from "next/image";



export function ProfilePicture({ size, path }: { size: string, path: string }) {
    return (
        <Image

            src={path}
            // width={size}
            // height={size}
            alt="User profile"
            width={48} // add youssef
            height={48} // add youssef
            unoptimized // add youssef
            className={`rounded-full ${size} shrink-0  object-cover`}
        />
    )
}


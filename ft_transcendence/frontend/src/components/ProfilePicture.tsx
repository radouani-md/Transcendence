import Image from "next/image";



export function ProfilePicture({ size, path }: { size: string, path: string }) {
    return (
        <Image
            src={path?.trim() || "/images/users/default-avatar.jpeg"}
            width={0}
            height={0}
            alt="User profile"
            unoptimized
            className={`rounded-full ${size} shrink-0  object-cover`}
        />
    )
}


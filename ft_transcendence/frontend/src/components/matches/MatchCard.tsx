import { Card, CardHeader, CardContent} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Match } from "@/types/matches";
import {
    Avatar,
    AvatarImage,
    AvatarFallback
} from "@/components/ui/avatar";
import { useTranslations } from "next-intl";

type MatchCardProps = {
    match: Match;
};



export function MatchCard({match}:MatchCardProps){
    const isLive =
        match.status === "LIVE" ||
        match.status === "IN_PLAY" ||
        match.status === "PAUSED";

    const isUpcoming =
        match.status === "TIMED" ||
        match.status === "SCHEDULED";
    const isFinished = match.status === "FINISHED";
    const matchTime = new Date(match.utcDate).toLocaleTimeString("en-GB", {
        hour:"2-digit",
        minute:"2-digit",
    });

    const t = useTranslations("Matches");

    return(
        <Card className="">
            
            <CardHeader>
                <p>{match.competition.name}</p>
                
                <Badge variant={isLive ? "destructive" : "secondary"}>
                    {isLive ? t("live") :
                        isUpcoming ? t("upcoming") :
                        isFinished ? t("finished") : match.status
                    }
                </Badge>
            </CardHeader>
            <CardContent className="grid grid-cols-3 items-center gap-4">
                <div className="flex flex-col items-center gap-2">
                    <Avatar className="size-14 rounded-none">
                        <AvatarImage
                            src={match.homeTeam.crest ?? undefined}
                            className="object-contain"
                            // alt={match.homeTeam.name ?? null}
                        />

                        <AvatarFallback>
                            {match.homeTeam.name?.slice(0, 2)}
                        </AvatarFallback>
                    </Avatar>
                    <p className="text-sm font-semibold text-center">
                        {match.homeTeam.name}
                    </p>
                </div>
                
                <div className="text-center text-2xl font-bold">
                    {isUpcoming ? (
                        <span>
                            {match.status === "TIMED" ? matchTime : t("tbd") }
                        </span>
                    ) : (
                        <span>
                            {match.score.fullTime.home ?? "-"}
                            {" : "}
                            {match.score.fullTime.away ?? "-"}
                        </span>
                    )}
                </div>

                 <div className="flex flex-col items-center gap-2">
                    <Avatar className="size-14 rounded-none">
                        <AvatarImage
                            src={match.awayTeam.crest ?? undefined}
                            className="object-contain"
                            // alt={match.homeTeam.name ?? null}
                        />

                        <AvatarFallback>
                            {match.awayTeam.name?.slice(0, 2)}
                        </AvatarFallback>
                    </Avatar>
                    <p className="text-sm font-semibold text-center">
                        {match.awayTeam.name}
                    </p>
                </div>
            </CardContent>
        </Card>

    )
}
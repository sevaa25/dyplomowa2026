import { Button } from "@/components/ui/button";
import { TestMonitoringContext } from "@/lib/services/test-monitoring";
import { ArrowLeft, MessageSquare } from "lucide-react";
import Link from "next/link";

type MonitorFooter = Pick<TestMonitoringContext, "testId">

interface TestMonitorFooterProps {
    props: MonitorFooter
}

export default function TestMonitorFooter({props}: TestMonitorFooterProps){
    return (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
                <Button variant="outline">
                <Link href="/monitoring" className="flex items-center">
                    <ArrowLeft className="mr-1.5 h-4 w-4" />
                    Wróć do listy monitoringu
                </Link>
                </Button>

                <Button variant="outline">
                <Link href={`/tests/${props.testId}/forum`} className="flex items-center">
                    <MessageSquare className="mr-1.5 h-4 w-4" />
                    Forum testu
                </Link>
                </Button>
            </div>
    )
}
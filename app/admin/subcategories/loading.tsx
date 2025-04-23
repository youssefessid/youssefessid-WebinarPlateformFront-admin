import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Loader2 } from "lucide-react"

export default function Loading() {
  return (
    <main className="container mx-auto py-10 px-4 md:px-6">
      <div className="text-3xl font-bold text-center mb-8 text-primary h-9 bg-muted/30 animate-pulse rounded"></div>

      <Card className="w-full border-accent">
        <CardHeader className="bg-secondary text-secondary-foreground rounded-t-lg">
          <div className="flex justify-between items-center">
            <CardTitle className="text-2xl font-bold h-7 w-48 bg-muted/30 animate-pulse rounded"></CardTitle>
            <div className="h-10 w-32 bg-muted/30 animate-pulse rounded"></div>
          </div>
        </CardHeader>
        <CardContent className="flex justify-center items-center py-12">
          <div className="text-center">
            <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto mb-4" />
            <p className="text-muted-foreground">Loading subcategories...</p>
          </div>
        </CardContent>
      </Card>
    </main>
  )
}

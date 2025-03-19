import { CheckCircle2 } from "lucide-react"

interface StepperProps {
  steps: string[]
  currentStep: number
  className?: string
}

export function Stepper({ steps, currentStep, className = "" }: StepperProps) {
  return (
    <div className={`mb-8 ${className}`}>
      <div className="flex justify-between mb-2">
        {steps.map((step, index) => (
          <div key={index} className="flex flex-col items-center">
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center border-2 ${
                currentStep > index + 1
                  ? "bg-primary border-primary text-primary-foreground"
                  : currentStep === index + 1
                    ? "border-primary text-primary"
                    : "border-muted-foreground text-muted-foreground"
              }`}
            >
              {currentStep > index + 1 ? <CheckCircle2 className="h-5 w-5" /> : index + 1}
            </div>
            <span className="text-xs mt-1 text-muted-foreground">{step}</span>
          </div>
        ))}
      </div>
      <div className="relative w-full h-2 bg-muted rounded-full mt-2">
        <div
          className="absolute top-0 left-0 h-full bg-primary rounded-full transition-all duration-300"
          style={{ width: `${((currentStep - 1) / (steps.length - 1)) * 100}%` }}
        />
      </div>
    </div>
  )
}


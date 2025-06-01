'use client';

import { useState } from 'react';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { recommendCoffee, type CoffeeRecommendationInput, type CoffeeRecommendationOutput } from '@/ai/flows/coffee-recommendation';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Wand2 } from 'lucide-react';

const formSchema = z.object({
  tastePreferences: z.string().min(10, { message: "Please describe your taste preferences in a bit more detail." }).max(500, {message: "Preferences should be under 500 characters."}),
});

type FormData = z.infer<typeof formSchema>;

export default function AiRecommenderForm() {
  const [recommendation, setRecommendation] = useState<CoffeeRecommendationOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      tastePreferences: '',
    },
  });

  const onSubmit: SubmitHandler<FormData> = async (data) => {
    setIsLoading(true);
    setRecommendation(null);
    try {
      const result = await recommendCoffee(data as CoffeeRecommendationInput);
      setRecommendation(result);
      toast({
        title: "Recommendation Ready!",
        description: "Our AI has found a coffee for you.",
      });
    } catch (error) {
      console.error("Error getting recommendation:", error);
      toast({
        title: "Error",
        description: "Could not get a recommendation at this time. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="font-headline text-2xl text-primary">Describe Your Dream Coffee</CardTitle>
        </CardHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <CardContent>
              <FormField
                control={form.control}
                name="tastePreferences"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel htmlFor="tastePreferences" className="text-muted-foreground">Your Taste Preferences</FormLabel>
                    <FormControl>
                      <Textarea
                        id="tastePreferences"
                        placeholder="e.g., I love a dark roast with chocolatey notes, suitable for French press."
                        rows={5}
                        className="resize-none"
                        {...field}
                        disabled={isLoading}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
            <CardFooter>
              <Button type="submit" className="w-full bg-accent text-accent-foreground hover:bg-accent/90" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Getting Recommendation...
                  </>
                ) : (
                  <>
                    <Wand2 className="mr-2 h-4 w-4" />
                    Find My Coffee
                  </>
                )}
              </Button>
            </CardFooter>
          </form>
        </Form>
      </Card>

      {recommendation && (
        <Card className="mt-8 shadow-lg animate-in fade-in duration-500">
          <CardHeader>
            <CardTitle className="font-headline text-2xl text-primary">Our Suggestion For You!</CardTitle>
            <CardDescription>Based on your preferences, we think you&apos;ll love this:</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <h3 className="text-xl font-semibold text-accent">{recommendation.recommendedCoffee}</h3>
            <p className="text-muted-foreground"><strong className="text-foreground">Why this coffee?</strong> {recommendation.reasoning}</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

import SectionTitle from '@/components/SectionTitle';
import AiRecommenderForm from '@/components/AiRecommenderForm';
import { Lightbulb } from 'lucide-react';

export default function AiRecommenderPage() {
  return (
    <div className="max-w-2xl mx-auto">
      <SectionTitle>Personalized Coffee Suggestions</SectionTitle>
      <div className="p-6 md:p-8 bg-card rounded-lg shadow-md text-center mb-8">
        <Lightbulb className="h-12 w-12 text-accent mx-auto mb-4" />
        <p className="text-muted-foreground">
          Tell us about your coffee preferences, and our AI barista will whip up a personalized recommendation just for you! 
          Describe your ideal flavor profiles, preferred roast levels, and brewing methods.
        </p>
      </div>
      <AiRecommenderForm />
    </div>
  );
}

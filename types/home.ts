export interface PartnerTypes {
    name: string;
    image: string
}

// Google Reviews 
export interface GoogleReviewTypes{
  name: string;
  relativePublishTimeDescription: string;
  rating: number;
  text?: {
    text: string;
  };
  authorAttribution?: {
    displayName: string;
    uri: string;
    photoUri: string;
  };
}
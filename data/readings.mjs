// Reader-facing text keyed to the immutable extraction in er.json.
// The chart variant omits figures already visible beside the explanation.
export const studyText = {
  "R2": {
    "text": "Do introduced Nile tilapia carry fewer parasite species than native black-belt cichlids?",
    "context": "The two fish species share habitat and have overlapping diets. The same 40 fish per species contributed to both richness summaries."
  },
  "R3": {
    "text": "Do introduced Nile tilapia carry fewer individual parasites than native black-belt cichlids?",
    "context": "The same fish contributed to richness and abundance estimates. Five organ groups were examined at each of five sites."
  },
  "L3": {
    "text": "Are nematodes or eye flukes less abundant on introduced peacock bass than on native predators in the Paraná basin?",
    "region": "Paraná basin, Brazil",
    "context": "Each group comprised 27 fish. The native fish came from earlier samples."
  },
  "S4": {
    "text": "Is parasite species richness lower on introduced fish than in the local native fish community after adjusting for native host species count?",
    "region": "England and Wales",
    "context": "Local native records were available for five of the seven introduced fish species. The comparator combines native species living alongside the introduced fish."
  },
  "L1": {
    "text": "Do introduced Cichla piquiti carry fewer endoparasite taxa or lower burdens of particular parasites than fish of the same species in their native basin?",
    "context": "The authors sampled Cichla piquiti in one reservoir per basin, in October 2009 in the native Tocantins basin and in March 2010 in the introduced Paraná basin."
  },
  "S1": {
    "text": "Do introduced fish carry fewer of their native-range parasite species per population than fish of the same species at home?",
    "context": "Seven host species were surveyed in England and Wales and compared with native-range records from the literature. Sampling effort differed between ranges."
  },
  "S2": {
    "text": "Is parasite species richness per population lower in the introduced range when parasites of all origins count?",
    "context": "The displayed fit uses six of seven host species. Leucaspius delineatus had unusually high introduced-range richness. The authors also analysed all seven species."
  },
  "S3": {
    "text": "Is specialist parasite richness per population lower in the introduced range, and does the answer depend on which origins count?",
    "context": "The comparison covers seven host species. Host specificity describes which hosts a parasite uses, independently of where it attaches."
  },
  "R4": {
    "text": "Is the negative association between parasite abundance and body condition weaker in introduced tilapia than in native black-belt cichlids?",
    "context": "The species were sampled at the same five sites. Body condition serves as a proxy for performance."
  },
  "L4": {
    "text": "Is the negative association between Contracaecum abundance and body condition weaker in introduced Cichla piquiti than in native Raphiodon vulpinus?",
    "region": "Paraná basin, Brazil",
    "source": "p. 280, broader prediction and p. 282, additional analyses",
    "context": "Only Raphiodon vulpinus had body condition data among the native comparators. Its sample predates the introduced sample.",
    "contextSource": "p. 280, Sampling and p. 282, additional analyses"
  },
  "L2": {
    "text": "Is the negative association between parasite abundance and body condition weaker in introduced Cichla piquiti than in the native population?",
    "context": "The authors sampled Cichla piquiti in one reservoir per basin, in October 2009 in the native Tocantins basin and in March 2010 in the introduced Paraná basin."
  },
  "R1": {
    "text": "What do the origins of parasites found on introduced tilapia in Panama tell us about escape from African parasites?"
  },
  "S5": {
    "text": "Do shared parasite records suggest local acquisition by introduced fish or spillover to native fish?",
    "region": "England and Wales",
    "formulation": "reconstructed",
    "source": "p. 2236, study objectives and p. 2240, Discussion",
    "context": "Introduced and native fish were examined in the same local communities."
  }
}

export const analysisText = {
  "R1.origin": {
    "observation": "One of the 11 parasite species recorded on tilapia in Panama was of African origin.",
    "reason": "This pattern is consistent with escape from original parasites. Without comparable African sampling, the fraction lost remains unknown.",
    "question": "How many parasite species recorded on tilapia in Panama were of African origin?",
    "chart": "Only one recorded species was of African origin."
  },
  "R2.richness": {
    "observation": "Tilapia carried a mean of 3.1 species per fish and native cichlids 7.6. The organ-group analysis found a host effect (p = 0.0001).",
    "reason": "The evidence supports lower richness in tilapia. The test compared organ-group profiles, while the two means describe the size and direction of the observed difference.",
    "question": "Do introduced Nile tilapia carry fewer parasite species than native black-belt cichlids?",
    "method": "Calculate mean richness per fish. Test the host difference across organ groups with a permutation MANOVA accounting for site (9,999 permutations).",
    "chart": "Mean richness was lower in tilapia. The organ-group analysis found a host effect (p = 0.0001)."
  },
  "R2.pooled": {
    "observation": "The 40 tilapia yielded 11 parasite species and the 40 native fish yielded 25.",
    "reason": "The pooled counts point towards lower richness in tilapia. The study reported no separate test of these two totals.",
    "question": "Were fewer distinct parasite species recorded across the entire tilapia sample than across the native cichlid sample?",
    "chart": "The pooled sample of tilapia contained fewer parasite species."
  },
  "R3.abundance": {
    "observation": "Native fish had higher counts in 23 of 25 organ–site combinations. The host term and host-by-site interaction were significant.",
    "reason": "The results support lower abundance in introduced fish overall. The size of the contrast varied among sites.",
    "question": "Do introduced Nile tilapia carry fewer individual parasites than native black-belt cichlids?",
    "method": "Compare counts of individual parasites across organ groups using a permutation MANOVA with host species, site and their interaction (9,999 permutations).",
    "chart": "The host term and host-by-site interaction were significant. Native fish had higher counts in most organ–site combinations."
  },
  "R4.condition": {
    "observation": "Parasite main effects had p = 0.43 in tilapia and p = 0.057 in native fish. The native site-by-parasite-group interaction had p = 0.002.",
    "reason": "Whether the association was weaker in tilapia remains open. Separate host models and a within-host interaction cannot establish a difference between the two species.",
    "question": "Is the negative association between parasite abundance and body condition weaker in introduced tilapia than in native black-belt cichlids?",
    "method": "Fit log weight against log length separately for each species after subtracting gonad weight. Use the residuals in separate ANCOVAs with site and parasite abundance by organ group.",
    "chart": "Neither parasite main effect met the 0.05 threshold. The site-by-parasite-group interaction was significant within native fish (p = 0.002)."
  },
  "L1.richness": {
    "observation": "The per-fish richness model identified no significant predictor, including locality.",
    "reason": "The study did not establish lower richness per fish in the introduced basin. The analysis also leaves open how similar the populations were.",
    "question": "Is endoparasite richness per Cichla piquiti lower in the introduced Paraná basin than in the native Tocantins basin?",
    "method": "Model the number of taxa per fish with Poisson regression using length, condition and locality as candidate predictors.",
    "authors": {
      "text": "The authors found no detectable difference in richness per fish. They caution that richness alone can miss changes in parasite abundance.",
      "source": "pp. 284–285, Discussion, Biogeographical scale"
    }
  },
  "L1.pooled": {
    "observation": "After the accidental record was excluded, each basin had seven analysed taxa. Five were treated as shared.",
    "reason": "The observed totals show no reduction in pooled richness. Equal sample counts cannot establish equal richness in the two populations.",
    "question": "Were fewer endoparasite taxa recorded across the introduced host sample than across the native-range sample?",
    "chart": "The pooled totals were equal after the accidental record was excluded."
  },
  "L1.nematode": {
    "observation": "The abundance model including host condition found more Contracaecum in the native basin (t = 3.96, p < 0.001).",
    "reason": "This comparison supports lower abundance of this nematode in the introduced basin. It cannot resolve the prediction for the whole parasite community.",
    "question": "Is Contracaecum abundance lower in the introduced basin than in the native basin?",
    "method": "Use the authors’ quasi-Poisson model of nematode counts to compare basins while accounting for host condition.",
    "authors": {
      "text": "The authors describe a heavier Contracaecum burden in the native basin, where the nematode was both more abundant and more prevalent.",
      "source": "p. 286, Discussion, Contracaecum"
    }
  },
  "L1.prevalence": {
    "observation": "S. megalodiscus infected 11% of introduced fish and 58% of native-range fish.",
    "reason": "A smaller fraction of the introduced sample carried this tapeworm, as predicted. The paper gives estimates for each basin without reporting a direct test of the prevalence difference.",
    "question": "Was a smaller proportion of fish infected with Sciadocephalus megalodiscus in the introduced basin?",
    "method": "Compare the fractions of examined fish carrying this tapeworm. This is our descriptive comparison of Table 1.",
    "chart": "A smaller proportion of introduced fish carried the tapeworm.",
    "authors": {
      "text": "The authors focus on the association with condition in the native basin. They suggest that introduced fish may have escaped the tapeworm’s harmful effects.",
      "source": "p. 286, Discussion, S. megalodiscus"
    }
  },
  "L1.intensity": {
    "observation": "Infected introduced fish carried 81 tapeworms on average, compared with 11 in the native range.",
    "reason": "Among infected fish, the observed pattern runs against the prediction of lighter infections. Few introduced fish were infected, and the estimated mean is imprecise.",
    "question": "Among infected fish, was the mean count of Sciadocephalus megalodiscus lower in the introduced basin?",
    "method": "Compare average tapeworm counts among infected hosts only. This is our descriptive comparison of Table 1.",
    "chart": "Infected introduced fish carried more tapeworms on average.",
    "authors": {
      "text": "The authors focus on the association with condition in the native basin. They suggest that introduced fish may have escaped the tapeworm’s harmful effects.",
      "source": "p. 286, Discussion, S. megalodiscus"
    }
  },
  "L1.abundance": {
    "observation": "Including uninfected fish, the mean counts were 9.00 per introduced fish and 6.42 per native-range fish.",
    "reason": "The sample means point against lower tapeworm abundance in the introduced basin. Their uncertainty leaves the population difference unresolved.",
    "question": "Across all examined fish, was mean Sciadocephalus megalodiscus abundance lower in the introduced basin?",
    "method": "Compare mean counts per examined fish, including zero counts. This is our descriptive comparison of Table 1.",
    "chart": "Including uninfected fish, the mean count was higher in the introduced sample.",
    "authors": {
      "text": "The authors focus on the association with condition in the native basin. They suggest that introduced fish may have escaped the tapeworm’s harmful effects.",
      "source": "p. 286, Discussion, S. megalodiscus"
    }
  },
  "L2.tapeworm": {
    "observation": "A negative association with S. megalodiscus was reported only in the native basin.",
    "reason": "The pattern is consistent with less harm in the introduced basin. The reported association alone does not establish a difference in slopes.",
    "question": "Is the negative association between Sciadocephalus megalodiscus abundance and body condition weaker in the introduced basin than in the native basin?",
    "method": "Model observed weight divided by weight predicted from length. The authors considered locality-by-abundance and parasite-by-parasite interactions. The reported associations do not supply a clear comparison of slopes.",
    "context": "The authors sampled Cichla piquiti in one reservoir per basin, in October 2009 in the native Tocantins basin and in March 2010 in the introduced Paraná basin. Body condition is a proxy for performance.",
    "authors": {
      "text": "The authors suggest that introduced fish may have escaped the negative effects of S. megalodiscus on body condition while still carrying the tapeworm.",
      "source": "p. 286, Discussion, S. megalodiscus"
    }
  },
  "L2.nematode": {
    "observation": "Contracaecum abundance was negatively associated with condition in both basins.",
    "reason": "The direction was the same in both basins. The published summary does not establish whether the association was weaker in introduced fish.",
    "question": "Is the negative association between Contracaecum abundance and body condition weaker in the introduced basin than in the native basin?",
    "method": "Model observed weight divided by weight predicted from length. The authors considered locality-by-abundance and parasite-by-parasite interactions. The reported associations do not supply a clear comparison of slopes.",
    "context": "The authors sampled Cichla piquiti in one reservoir per basin, in October 2009 in the native Tocantins basin and in March 2010 in the introduced Paraná basin. Body condition is a proxy for performance.",
    "authors": {
      "text": "The authors report that fish carrying more Contracaecum were in poorer condition in both basins. The nematode was more abundant in the native basin.",
      "source": "p. 286, Discussion, Contracaecum"
    }
  },
  "L2.eye_fluke": {
    "observation": "A negative association with Austrodiplostomum was reported only in the native basin. Just three native-range fish were infected.",
    "reason": "Sparse infections and the lack of a clear between-basin slope estimate leave the prediction unresolved.",
    "question": "Is the negative association between Austrodiplostomum abundance and body condition weaker in the introduced basin than in the native basin?",
    "method": "Model observed weight divided by weight predicted from length. The authors considered locality-by-abundance and parasite-by-parasite interactions. The reported associations do not supply a clear comparison of slopes.",
    "context": "The authors sampled Cichla piquiti in one reservoir per basin, in October 2009 in the native Tocantins basin and in March 2010 in the introduced Paraná basin. Body condition is a proxy for performance.",
    "authors": {
      "text": "The authors caution that infection in only three native-range fish makes the biological significance of the association uncertain.",
      "source": "p. 286, Discussion, Austrodiplostomum"
    },
    "evidenceSource": "p. 282, Results, condition model and p. 286, Discussion, sparse infections"
  },
  "L3.hoplias": {
    "observation": "The nematode comparison with H. malabaricus yielded p = 0.229.",
    "reason": "The comparison does not establish lower nematode abundance in introduced fish. The overall three-host test cannot settle this particular pair.",
    "method": "Compare Contracaecum counts on C. piquiti and Hoplias malabaricus using the pairwise Mann–Whitney test in Table 2.",
    "context": "The comparison used 27 introduced C. piquiti and 27 native Hoplias malabaricus from an earlier sample.",
    "chart": "The pairwise test did not detect a difference in nematode counts between the two hosts.",
    "authors": {
      "text": "The authors found no clear advantage for the introduced host with respect to Contracaecum. The significant pairwise difference was between the two native species.",
      "source": "p. 282, Results and p. 286, Discussion, Community scale"
    }
  },
  "L3.raphiodon": {
    "observation": "The nematode comparison with R. vulpinus yielded p = 0.088.",
    "reason": "The evidence does not resolve whether introduced fish carried fewer nematodes than R. vulpinus. The two native hosts differed from one another.",
    "method": "Compare Contracaecum counts on C. piquiti and Raphiodon vulpinus using the pairwise Mann–Whitney test in Table 2.",
    "context": "The comparison used 27 introduced C. piquiti and 27 native Raphiodon vulpinus from an earlier sample.",
    "chart": "The pairwise test did not detect a difference in nematode counts between the two hosts.",
    "authors": {
      "text": "The authors found no clear advantage for the introduced host with respect to Contracaecum. The significant pairwise difference was between the two native species.",
      "source": "p. 282, Results and p. 286, Discussion, Community scale"
    }
  },
  "L3.eye_fluke": {
    "observation": "The authors reported more eye flukes on H. malabaricus than on introduced C. piquiti (p = 0.007).",
    "reason": "The reported result favours lower eye-fluke abundance in introduced fish for this host pair. It leaves the broader prediction about overall infestation open.",
    "method": "Compare Diplostomidae eye-fluke counts on C. piquiti and H. malabaricus with a Mann–Whitney test.",
    "context": "The comparison used 27 introduced C. piquiti and 27 native H. malabaricus from an earlier sample. Only this native species was compared for eye flukes.",
    "chart": "The authors reported more eye flukes on H. malabaricus than on introduced C. piquiti.",
    "limitations": [
      "This comparison covers one parasite group and one native host species. The p-value is reproduced as reported."
    ],
    "authors": {
      "text": "The authors suggest that fewer eye flukes could give introduced fish an advantage when competing for prey.",
      "source": "p. 287, Discussion, eye flukes and p. 279, Abstract"
    }
  },
  "L4.condition": {
    "observation": "The final model retained neither host species nor nematode abundance.",
    "reason": "The model did not establish weaker harm in introduced fish. A direct test of differing slopes would need a host-by-abundance contrast or equivalent evidence.",
    "question": "Is the negative association between Contracaecum abundance and body condition weaker in introduced Cichla piquiti than in native Raphiodon vulpinus?",
    "method": "Model relative body condition using host species and Contracaecum abundance. The authors list these two predictors without specifying an interaction.",
    "authors": {
      "text": "The authors saw no evidence that Contracaecum had a weaker effect on the introduced host than on the native predator.",
      "source": "p. 286, Discussion, Community scale"
    }
  },
  "S1.richness": {
    "observation": "The slope was 0.22 (95% CI −0.24 to 0.67). Separately, 8.5% of pooled native-range species records were also recorded after introduction.",
    "reason": "The interval lies below the authors’ reference slope of 1, supporting a reduction in original parasite richness under their criterion. The slope does not measure the fraction retained.",
    "chart": "The interval for the slope lies below 1. Separately, 8.5% of pooled native-range species records were also recorded after introduction.",
    "question": "Do introduced fish carry fewer of their native-range parasite species per population than fish of the same species at home?",
    "method": "Divide recorded species counts by the number of contributing studies or populations in each range. Compare the regression slope with 1 under the authors’ criterion."
  },
  "S2.richness": {
    "observation": "Excluding L. delineatus, the slope was 0.21 (95% CI −0.81 to 1.22). Including it also left the test unresolved.",
    "reason": "The interval includes 1, so a decline in all-origin richness remains uncertain. There was no direct test of whether the two origin-specific fits differ.",
    "chart": "The interval includes 1 after excluding L. delineatus. The full sample also left the test unresolved.",
    "authors": {
      "text": "The authors suggest that acquiring local parasites offset losses of original species in the per-population richness measure.",
      "source": "p. 2242, Discussion, acquisition of local parasites"
    },
    "question": "Is parasite species richness per population lower in the introduced range when parasites of all origins count?",
    "method": "Divide recorded species counts by the number of contributing studies or populations in each range. Compare the regression slope with 1 under the authors’ criterion."
  },
  "S3.original": {
    "observation": "The authors reported a difference for original specialists (Z = −2.86, p < 0.01). Table 1 supplies the underlying counts and specialist percentages.",
    "reason": "The comparison supports a reduction in original specialist richness. It does not show that specialists declined more than generalists.",
    "question": "Is the richness of native-range specialist parasites lower per population in the introduced range?",
    "method": "Compare the richness of native-range specialists per population across ranges using the Mann–Whitney U test.",
    "chart": "The authors reported a difference for original specialists (Z = −2.86). Table 1 gives the host-specific counts and specialist percentages.",
    "authors": {
      "text": "The authors report a difference for original specialists. They also note that many parasites retained after introduction were monogeneans with high host specificity.",
      "source": "p. 2239, Results and p. 2240, Discussion"
    }
  },
  "S3.all": {
    "observation": "For all origins, the authors reported no detectable difference in specialist richness (p > 0.05, reported jointly with other tests).",
    "reason": "The analysis leaves a decline in specialist richness unresolved when locally acquired species also count. It cannot establish equality across ranges.",
    "question": "Is specialist parasite richness per population lower in the introduced range when all origins count?",
    "method": "Compare specialist richness per population across ranges using the Mann–Whitney U test, including locally acquired species.",
    "authors": {
      "text": "With all origins included, the authors report no detectable difference for specialists or for the other parasite categories they tested.",
      "source": "p. 2239, Results, all-origin comparisons"
    }
  },
  "S4.richness": {
    "observation": "Five introduced species had local comparators. The slope was 0.51 (95% CI −2.56 to 3.58).",
    "reason": "The interval extends well below and above 1. These data cannot distinguish lower richness in introduced fish from several other plausible patterns.",
    "question": "Is parasite species richness lower on introduced fish than in the local native fish community after adjusting for native host species count?",
    "chart": "The interval for the five comparable introduced species spans the reference slope of 1.",
    "limitations": [
      "Only five introduced host species had local comparators. The slope and interval come from the Results text."
    ]
  },
  "S5.exchange": {
    "observation": "Seven shared parasites were described as local generalists. The authors detected no introduced parasites on the sampled native fish.",
    "reason": "These observations are consistent with acquisition of local parasites. The shared records alone cannot demonstrate transmission direction or rule out spillover elsewhere.",
    "question": "Do shared parasite records suggest local acquisition by introduced fish or spillover to native fish?",
    "method": "Identify the origins of shared parasites and check native fish for parasites introduced with non-native hosts.",
    "limitations": [
      "Shared records cannot establish transmission direction or show whether introduced hosts increased transmission of local parasites."
    ]
  }
}

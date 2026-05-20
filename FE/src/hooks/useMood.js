import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { addMood, getMoodList } from '../apis/mood';

export const useMoodList = (options = {}) => {
  const { enabled = true } = options;

  return useQuery({
    queryKey: ['mood-list'],
    queryFn: () => getMoodList(),
    enabled,
  });
};

export const useAddMood = ({ ...rest }) => {
    const queryClient = useQueryClient();
  
    return useMutation({
      mutationFn: ({ data }) => addMood({ data }),
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['mood-list'] });
      },
      ...rest,
    });
  };
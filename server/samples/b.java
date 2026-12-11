public class Main {
    // this function adds all positive numbers
    public static int addAll(int[] nums) {
        int total = 0;
        for (int j = 0; j < nums.length; j++) {
            if (nums[j] > 0) {
                total = total + nums[j];
            }
        }
        return total;
    }

    public static void main(String[] args) {
        int[] values = {1, 2, 3, 4, 5};
        int answer = addAll(values);
        System.out.println(answer);
    }
}
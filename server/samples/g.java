public class g {
    public static void main(String[] args) {
        int[] values = {10, 20, 30, 40};
        System.out.println("Total: " + computeSum(values));
    }

    public static int computeSum(int[] numbers) {
        int total = 0;
        for (int i = 0; i < numbers.length; i++) {
            total += numbers[i];
        }
        return total;
    }
}
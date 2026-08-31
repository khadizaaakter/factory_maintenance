<template>
  <div class="p-6 max-w-6xl mx-auto">
    <h1 class="text-2xl font-bold text-center mb-6">Maintenance Chart on-line software Model</h1>

    <div class="overflow-x-auto">
      <table class="w-full border-collapse border border-gray-300">
        <!-- Header Row -->
        <thead>
          <tr>
            <th class="border border-gray-300 p-2" rowspan="2">m/c name</th>
            <th class="border border-gray-300 p-2" rowspan="2">Main parts</th>
            <th class="border border-gray-300 p-2" rowspan="2">Component name</th>
            <th class="border border-gray-300 p-2" rowspan="2">Code No.</th>
            <th class="border border-gray-300 p-2" rowspan="2">Mait. type</th>
            <th class="border border-gray-300 p-2 text-center" colspan="11">July 24</th>
            <th class="border border-gray-300 p-2" rowspan="2">Rqr Cost (lac)</th>
            <th class="border border-gray-300 p-2" rowspan="2">Rqr Qty</th>
            <th class="border border-gray-300 p-2" rowspan="2">Actual Cost (lac)</th>
            <th class="border border-gray-300 p-2" rowspan="2">Actual Qty</th>
          </tr>
          <tr>
            <template v-for="day in ['1', '2', '3', '', '', '', '', '28', '29', '30']" :key="day">
              <th class="border border-gray-300 p-2 w-12">{{ day }}</th>
            </template>
          </tr>
        </thead>

        <!-- Table Body -->
        <tbody>
          <tr>
            <td class="border border-gray-300 p-2" rowspan="10">Diaper</td>
            <td class="border border-gray-300 p-2" rowspan="5">A (Cutting section)</td>
            <td class="border border-gray-300 p-2">a (knife)</td>
            <td class="border border-gray-300 p-2">001</td>
            <td class="border border-gray-300 p-2">Estimate<br>Real</td>
            <td class="border border-gray-300 p-2 text-center">▲</td>
            <td class="border border-gray-300 p-2 text-center"></td>
            <td class="border border-gray-300 p-2 text-center">☒</td>
            <td class="border border-gray-300 p-2"></td>
            <td class="border border-gray-300 p-2"></td>
            <td class="border border-gray-300 p-2">|</td>
            <td class="border border-gray-300 p-2"></td>
            <td class="border border-gray-300 p-2">•</td>
            <td class="border border-gray-300 p-2"></td>
            <td class="border border-gray-300 p-2"></td>
            <td class="border border-gray-300 p-2 text-center">10</td>
            <td class="border border-gray-300 p-2 text-center">1</td>
            <td class="border border-gray-300 p-2 text-center">8</td>
            <td class="border border-gray-300 p-2 text-center">1</td>
          </tr>
          <!-- Additional rows for components b, c, d, e -->
          <template v-for="component in ['b', 'c', 'd', 'e']" :key="component">
            <tr>
              <td class="border border-gray-300 p-2">{{ component }}</td>
              <td class="border border-gray-300 p-2"></td>
              <td class="border border-gray-300 p-2"></td>
              <td v-for="i in 10" :key="i" class="border border-gray-300 p-2"></td>
              <td class="border border-gray-300 p-2"></td>
              <td class="border border-gray-300 p-2"></td>
              <td class="border border-gray-300 p-2"></td>
              <td class="border border-gray-300 p-2"></td>
            </tr>
          </template>

          <!-- Section B -->
          <template v-for="component in ['p', 'q', 'r', 's', 't']" :key="component">
            <tr>
              <td v-if="component === 'p'" class="border border-gray-300 p-2" rowspan="5">B</td>
              <td class="border border-gray-300 p-2">{{ component }}</td>
              <td class="border border-gray-300 p-2"></td>
              <td class="border border-gray-300 p-2"></td>
              <td v-for="i in 10" :key="i" class="border border-gray-300 p-2"></td>
              <td class="border border-gray-300 p-2"></td>
              <td class="border border-gray-300 p-2"></td>
              <td class="border border-gray-300 p-2"></td>
              <td class="border border-gray-300 p-2"></td>
            </tr>
          </template>
        </tbody>
      </table>
    </div>

    <!-- Legend -->
    <div class="mt-6 space-y-4">
      <div>
        <h3 class="font-bold mb-2">Maintenance Chart Model</h3>
        <p>Maintenance procedure:</p>
        <ul class="list-none pl-4">
          <li>1. Check - ▲</li>
          <li>2. Clean - ☒</li>
          <li>3. Change - •</li>
          <li>4. Repair - |</li>
        </ul>
      </div>

      <div>
        <p>Maintenance Type:</p>
        <ul class="list-none pl-4">
          <li>1. Catalog instruction – C</li>
          <li>2. Experience – E</li>
        </ul>
      </div>

      <div>
        <h3 class="font-bold mb-2">Data input</h3>
        <ul class="list-none pl-4">
          <li>•(001) – 8 lac</li>
          <li>|(001) – 2 lac</li>
        </ul>
      </div>
    </div>
  </div>
</template>

<script setup>
</script>

<style scoped></style>
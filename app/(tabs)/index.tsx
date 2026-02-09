import { LinearGradient } from 'expo-linear-gradient';
import React, { useCallback, useEffect, useState } from 'react';
import { FlatList, StatusBar, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FilterPanel } from '../../components/FilterPanel';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { PaginationControls } from '../../components/PaginationControls';
import { PokemonCard } from '../../components/PokemonCard';
import { SearchBar } from '../../components/SearchBar';
import { useDebounce } from '../../hooks/useDebounce';
import { fetchPokemonDetailsForList, getAllPokemonLite, getPokemonByType, getPokemonList, PokemonBasic } from '../../services/pokeApi';

const ITEMS_PER_PAGE = 20;

export default function HomeScreen() {
  const [pokemonList, setPokemonList] = useState<PokemonBasic[]>([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTypes, setActiveTypes] = useState<string[]>([]);
  const [allTypedPokemon, setAllTypedPokemon] = useState<any[]>([]);
  const [allPokemonLite, setAllPokemonLite] = useState<any[]>([]);
  const [filteredCount, setFilteredCount] = useState(0);

  const insets = useSafeAreaInsets();
  const debouncedSearchQuery = useDebounce(searchQuery, 300);

  // Load initial data
  useEffect(() => {
    getAllPokemonLite().then(data => {
      setAllPokemonLite(data);
    });
  }, []);

  // Main Data Logic
  useEffect(() => {
    if (debouncedSearchQuery.trim()) {
      handleSearch(debouncedSearchQuery);
    } else {
      // If no search, rely on type filters or default list
      if (activeTypes.length > 0) {
        // Already handled by handleTypeToggle logic updating allTypedPokemon? 
        // We need to ensure we reload when search is cleared
        loadPokemon(1, activeTypes, allTypedPokemon);
      } else {
        loadPokemon(1, []);
      }
    }
  }, [debouncedSearchQuery, activeTypes, allTypedPokemon]); // Dependency on allTypedPokemon might cause loops if not careful

  // Avoid double calling on type change by separating concerns
  // When activeTypes changes, we update allTypedPokemon, then loadPokemon is called.
  // But search overrides everything.

  const loadPokemon = useCallback(async (page: number, types: string[] = [], typedList: any[] = []) => {
    setLoading(true);
    try {
      let newPokemon: PokemonBasic[] = [];
      let totalCount = 1302;

      if (types.length > 0) {
        const listToUse = typedList.length > 0 ? typedList : allTypedPokemon;
        totalCount = listToUse.length;
        setTotalPages(Math.ceil(totalCount / ITEMS_PER_PAGE));
        setFilteredCount(totalCount);

        const start = (page - 1) * ITEMS_PER_PAGE;
        const end = start + ITEMS_PER_PAGE;
        const slice = listToUse.slice(start, end);

        if (slice.length > 0) {
          newPokemon = await fetchPokemonDetailsForList(slice);
        }
      } else {
        totalCount = 1025;
        setTotalPages(Math.ceil(totalCount / ITEMS_PER_PAGE));
        setFilteredCount(totalCount);

        const offset = (page - 1) * ITEMS_PER_PAGE;
        newPokemon = await getPokemonList(ITEMS_PER_PAGE, offset);
      }

      setPokemonList(newPokemon);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, [allTypedPokemon]);

  const handleSearch = async (query: string) => {
    const cleanQuery = query.toLowerCase().trim();
    if (!cleanQuery) return;

    setLoading(true);
    try {
      // Search by Name or ID
      const matches = allPokemonLite.filter((p: any) => {
        const id = p.url.split('/')[6];
        return p.name.includes(cleanQuery) || id === cleanQuery;
      });

      setFilteredCount(matches.length);

      if (matches.length === 0) {
        setPokemonList([]);
        setTotalPages(0);
      } else {
        // Pagination for search results
        // We use 'allTypedPokemon' state to store search results temporarily to reuse pagination logic
        // This is a bit of a hack to reuse the state variable, but effective for this size
        // Ideally we'd have 'currentDataSource' state.

        // Wait, if we setAllTypedPokemon here, it might trigger the useEffect above?
        // Let's separate the logic.

        const total = matches.length;
        setTotalPages(Math.ceil(total / ITEMS_PER_PAGE));
        setCurrentPage(1); // Reset to page 1

        const topMatches = matches.slice(0, ITEMS_PER_PAGE);
        const details = await fetchPokemonDetailsForList(topMatches);
        setPokemonList(details);
      }
    } catch (error) {
      console.error(error);
      setPokemonList([]);
    } finally {
      setLoading(false);
    }
  };

  const handleTypeToggle = async (type: string) => {
    // Clear search when filtering by type
    if (searchQuery) setSearchQuery('');

    let newTypes;
    if (activeTypes.includes(type)) {
      newTypes = activeTypes.filter(t => t !== type);
    } else {
      newTypes = [...activeTypes, type];
    }

    setActiveTypes(newTypes);
    setCurrentPage(1);
    setPokemonList([]);

    if (newTypes.length > 0) {
      setLoading(true);
      try {
        const promises = newTypes.map(t => getPokemonByType(t));
        const results = await Promise.all(promises);
        const combined = results.flat();
        const uniqueMap = new Map();
        combined.forEach(p => {
          if (!uniqueMap.has(p.name)) {
            uniqueMap.set(p.name, p);
          }
        });
        const uniqueList = Array.from(uniqueMap.values());
        setAllTypedPokemon(uniqueList);
        // loadPokemon will be called by useEffect? No, useEffect depends on debouncedSearchQuery
        // We should call it manually here or have a separate effect for activeTypes
        await loadPokemon(1, newTypes, uniqueList);
      } catch (error) {
        console.error(error);
        setLoading(false);
      }
    } else {
      setAllTypedPokemon([]);
      loadPokemon(1, []);
    }
  };

  const handleClearTypes = () => {
    setActiveTypes([]);
    setAllTypedPokemon([]);
    setCurrentPage(1);
    loadPokemon(1, []);
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);

    if (debouncedSearchQuery.trim()) {
      // Pagination for search
      const cleanQuery = debouncedSearchQuery.toLowerCase().trim();
      const matches = allPokemonLite.filter((p: any) => {
        const id = p.url.split('/')[6];
        return p.name.includes(cleanQuery) || id === cleanQuery;
      });

      const start = (page - 1) * ITEMS_PER_PAGE;
      const end = start + ITEMS_PER_PAGE;
      const slice = matches.slice(start, end);

      setLoading(true);
      fetchPokemonDetailsForList(slice).then(res => {
        setPokemonList(res);
        setLoading(false);
      });
    } else {
      loadPokemon(page, activeTypes);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      <LinearGradient
        colors={['#EF5350', '#D32F2F']}
        style={[styles.headerGradient, { paddingTop: insets.top }]}
      >
        <View style={styles.headerContent}>
          <Text style={styles.title}>Pokédex</Text>
        </View>
      </LinearGradient>

      <View style={styles.contentContainer}>
        <SearchBar
          value={searchQuery}
          onChangeText={setSearchQuery}
          onSearch={() => { }} // Handled by debounce
        />

        {debouncedSearchQuery.trim().length > 0 && (
          <View style={styles.resultsBar}>
            <Text style={styles.resultsText}>
              {filteredCount} resultados para "{debouncedSearchQuery}"
            </Text>
          </View>
        )}

        {!debouncedSearchQuery && (
          <FilterPanel
            activeTypes={activeTypes}
            onToggleType={handleTypeToggle}
            onClear={handleClearTypes}
          />
        )}

        {loading ? (
          <View style={styles.center}>
            <LoadingSpinner />
          </View>
        ) : (
          <FlatList
            data={pokemonList}
            renderItem={({ item, index }) => <PokemonCard pokemon={item} index={index} />}
            keyExtractor={(item) => item.id.toString()}
            numColumns={2}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            columnWrapperStyle={styles.columnWrapper}
            ListFooterComponent={
              totalPages > 1 ? (
                <PaginationControls
                  currentPage={currentPage}
                  totalPages={totalPages}
                  onPageChange={handlePageChange}
                />
              ) : null
            }
            ListEmptyComponent={
              !loading && (
                <View style={styles.center}>
                  <Text style={styles.emptyText}>No se encontraron Pokémon</Text>
                </View>
              )
            }
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAFAFA',
  },
  headerGradient: {
    paddingBottom: 20,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    elevation: 5,
    zIndex: 10,
  },
  headerContent: {
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFF',
    textShadowColor: 'rgba(0,0,0,0.2)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  contentContainer: {
    flex: 1,
    marginTop: -20,
  },
  listContent: {
    paddingHorizontal: 10,
    paddingBottom: 20,
    paddingTop: 10,
  },
  columnWrapper: {
    justifyContent: 'space-between',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  resultsBar: {
    paddingHorizontal: 20,
    paddingBottom: 10,
  },
  resultsText: {
    color: '#666',
    fontSize: 14,
    fontStyle: 'italic',
  },
  emptyText: {
    fontSize: 18,
    color: '#999',
    marginTop: 50,
  },
});
